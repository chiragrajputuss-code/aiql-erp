import { NextRequest, NextResponse } from "next/server";
import { validateRequest } from "@/lib/auth";
import { prisma, getOrgMappings } from "@aiql/db";
import {
  parseExcelUpload, parseCsv, mapColumn, shouldSkipColumn,
  Gstr2bLayoutError, gstr2bPeriodFromFilename,
} from "@aiql/erp-connectors";
import { detectDocumentType, extractPeriod } from "@aiql/document-types";
import type { DetectionCandidate, DetectionResult, ExtractedPeriod } from "@aiql/document-types";
import { z } from "zod";

// ─── GET — list all connections for org ───────────────────────────────────────

export async function GET(req: NextRequest) {
  const { user } = await validateRequest();
  if (!user) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const connections = await prisma.erpConnection.findMany({
    where: { orgId: user.orgId },
    include: { uploadedFile: true },
    orderBy: { createdAt: "desc" },
  });

  // Enrich each FILE_UPLOAD connection with the actual GL date range so the
  // close wizard and connection detail page can show the data period and
  // auto-populate start/end dates correctly.
  const enriched = await Promise.all(
    connections.map(async (c) => {
      const tableName = c.uploadedFile?.tableName;
      if (!tableName) return { ...c, glMinDate: null as string | null, glMaxDate: null as string | null };
      try {
        const rows = await prisma.$queryRawUnsafe<{ min_d: Date | null; max_d: Date | null }[]>(
          `SELECT MIN(transaction_date) AS min_d, MAX(transaction_date) AS max_d FROM "${tableName}"`,
        );
        return {
          ...c,
          glMinDate: rows[0]?.min_d ? new Date(rows[0].min_d).toISOString().slice(0, 10) : null,
          glMaxDate: rows[0]?.max_d ? new Date(rows[0].max_d).toISOString().slice(0, 10) : null,
        };
      } catch {
        return { ...c, glMinDate: null as string | null, glMaxDate: null as string | null };
      }
    }),
  );

  return NextResponse.json(enriched);
}

// ─── POST — create connection (ERP or file upload) ───────────────────────────

const erpSchema = z.object({
  erpType:     z.enum(["TALLY", "ZOHO_BOOKS", "QUICKBOOKS", "XERO", "SAP", "ORACLE", "CUSTOM"]),
  displayName: z.string().min(1),
  credentials: z.record(z.unknown()),
});

export async function POST(req: NextRequest) {
  const { user } = await validateRequest();
  if (!user) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const ct = req.headers.get("content-type") ?? "";

  // ── File upload path ───────────────────────────────────────────────────────
  if (ct.includes("multipart/form-data")) {
    const form = await req.formData();
    const file = form.get("file") as File | null;
    const displayName = form.get("displayName") as string | null;

    if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });
    if (file.size > 50 * 1024 * 1024) return NextResponse.json({ error: "File exceeds 50 MB limit" }, { status: 413 });

    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    const buffer = Buffer.from(await file.arrayBuffer());

    // parseExcelUpload reads a GST-portal GSTR-2B workbook (Read me sheet,
    // title rows, two-row merged headings, one sheet per section) into flat
    // rows; every other Excel file is read exactly as before.
    let parsed;
    try {
      parsed = ext === "csv" || ext === "tsv"
        ? parseCsv(buffer)
        : parseExcelUpload(buffer);
    } catch (e) {
      if (e instanceof Gstr2bLayoutError) {
        // The file is recognisably a GSTR-2B but could not be read safely.
        // Say exactly what was missing — never fall back to a guess.
        return NextResponse.json({
          error:        `This looks like a GSTR-2B from the GST portal, but it could not be read safely. ${e.message}`,
          code:         e.code,
          sheet:        e.sheet,
          missing:      e.missing,
          headingsSeen: e.headingsSeen,
        }, { status: 422 });
      }
      return NextResponse.json({ error: `File parse error: ${(e as Error).message}` }, { status: 422 });
    }
    const isPortalGstr2b = parsed.recognisedLayout === "GSTR_2B_PORTAL";

    // Load prior confirmed mappings for this org (empty object if none saved yet)
    const priorMappings = await getOrgMappings(user.orgId);

    // Auto-detect columns — prior org mappings take precedence over heuristics
    const sampleSize = Math.min(parsed.rows.length, 100);
    const detectedMappings = parsed.headers.map((header: string) => {
      const sampleValues = parsed.rows.slice(0, sampleSize).map((r: Record<string, unknown>) => r[header]);
      const skipResult   = shouldSkipColumn(header, sampleValues);
      if (skipResult.skip) {
        return { originalName: header, canonicalName: null, confidence: 0,
          detectionMethod: "skipped" as const, skip: true, skipReason: skipResult.reason };
      }
      // Org-saved mapping wins — user confirmed this before, show it pre-filled at full confidence
      if (priorMappings[header]) {
        return {
          originalName:    header,
          canonicalName:   priorMappings[header],
          confidence:      1.0,
          detectionMethod: "org_saved" as const,
          skip:            false,
        };
      }
      const mapping = mapColumn(header, sampleValues);
      return { ...mapping, skip: false };
    });

    // Create PENDING connection — table not yet created
    const connection = await prisma.erpConnection.create({
      data: {
        orgId:       user.orgId,
        erpType:     "FILE_UPLOAD",
        displayName: displayName ?? file.name,
        status:      "PENDING",
        credentialsArn: "",
        // Store raw file bytes + parse result temporarily in cache
        schemaCacheJson: JSON.stringify({
          _pending: true,
          fileName: file.name,
          mimeType: file.type,
          sizeBytes: file.size,
          rowCount:  parsed.rowCount,
          rows:      parsed.rows,     // stored temporarily until confirm
          headers:   parsed.headers,
        }),
      },
    });

    // Auto-detect document type from column headers (deterministic heuristics, no LLM)
    let detection: DetectionResult = detectDocumentType(parsed.headers, file.name);
    if (isPortalGstr2b) {
      // The workbook's own structure identified it (B2B sheet with the
      // portal's headings) — that is stronger evidence than column scoring.
      const best: DetectionCandidate = {
        type:            "GSTR_2B",
        confidence:      1,
        matchedColumns:  parsed.headers,
        missingRequired: [],
        schemaVersion:   null,
      };
      detection = {
        ...detection,
        best,
        candidates:  [best, ...detection.candidates.filter((c) => c.type !== "GSTR_2B")],
        isAmbiguous: false,
      };
    }

    // Extract period from filename + date column sample
    const dateSample: Record<string, string[]> = {};
    const dateLikeCols = parsed.headers.filter((h: string) =>
      /date|period|month|quarter/i.test(h)
    );
    for (const col of dateLikeCols.slice(0, 3)) {
      dateSample[col] = parsed.rows
        .slice(0, 200)
        .map((r: Record<string, unknown>) => String(r[col] ?? ""))
        .filter(Boolean);
    }
    let period: ExtractedPeriod = extractPeriod({ filename: file.name, columns: parsed.headers, dateSample });
    if (isPortalGstr2b) {
      // A GSTR-2B covers exactly one month. The portal states it in the file
      // name ("<MMYYYY>_<GSTIN>_GSTR2B_<date>") and, where present, inside the
      // workbook. The generic extractor must not be trusted with that name:
      // it reads "102026_27…" (October 2026, a Maharashtra GSTIN) as financial
      // year 2026-27. Dates are UTC midnight so the day shown does not move
      // with the server's timezone.
      const fromName = gstr2bPeriodFromFilename(file.name);
      const stated   = fromName ?? parsed.gstr2b?.returnPeriod ?? null;
      if (stated) {
        period = {
          periodStart: new Date(Date.UTC(stated.year, stated.month - 1, 1)),
          periodEnd:   new Date(Date.UTC(stated.year, stated.month, 0)),
          source:      fromName ? "filename" : "date_column",
          confidence:  0.95,
          rawHint:     fromName ? file.name : "Tax Period / Financial Year stated in the workbook",
        };
      } else if (period.source === "filename") {
        // A financial-year reading of the name is wrong for a one-month
        // statement. Fall back to the dates in the data, as for any file
        // whose name says nothing.
        period = extractPeriod({ filename: "", columns: parsed.headers, dateSample });
      }
    }

    return NextResponse.json({
      connectionId:     connection.id,
      detectedMappings,
      preview:          parsed.rows.slice(0, 5),
      headers:          parsed.headers,
      rowCount:         parsed.rowCount,
      fileName:         file.name,
      detection,
      period,
      // Present only for a recognised GSTR-2B portal workbook: what was read
      // from which sheet, and what was not.
      ...(isPortalGstr2b ? { notes: parsed.notes ?? [], gstr2b: parsed.gstr2b } : {}),
    });
  }

  // ── ERP connection path ────────────────────────────────────────────────────
  const body = await req.json();
  const parsed = erpSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const { erpType, displayName, credentials } = parsed.data;

  const connection = await prisma.erpConnection.create({
    data: {
      orgId: user.orgId,
      erpType,
      displayName,
      status: "PENDING",
      credentialsArn: (credentials as Record<string, string>).credentialsArn ?? "",
    },
  });

  return NextResponse.json(connection, { status: 201 });
}

// ─── DELETE — remove all connections ─────────────────────────────────────────

export async function DELETE(req: NextRequest) {
  const { user } = await validateRequest();
  if (!user) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  // Bulk delete handled per-connection via [id] route
  return NextResponse.json({ error: "Use DELETE /connections/:id" }, { status: 405 });
}
