import { NextRequest, NextResponse } from "next/server";
import { validateRequest } from "@/lib/auth";
import { prisma } from "@aiql/db";
import {
  parseExcelUpload, parseCsv, mapColumn, shouldSkipColumn, dropTempTable, Gstr2bLayoutError,
} from "@aiql/erp-connectors";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const { user } = await validateRequest();
  if (!user) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const connection = await prisma.erpConnection.findFirst({
    where: { id: params.id, orgId: user.orgId },
    include: { uploadedFile: true },
  });
  if (!connection || connection.erpType !== "FILE_UPLOAD") {
    return NextResponse.json({ error: "FILE_UPLOAD connection not found" }, { status: 404 });
  }

  const form = await req.formData();
  const file = form.get("file") as File | null;
  if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const buffer = Buffer.from(await file.arrayBuffer());

  // A GST-portal GSTR-2B workbook is flattened by its own reader; any other
  // Excel file is read exactly as before. A 2B that cannot be read safely is
  // refused here, BEFORE the existing table is dropped, so a bad re-upload
  // does not cost the user the data they already had.
  let parsed;
  try {
    parsed = ext === "csv" || ext === "tsv" ? parseCsv(buffer) : parseExcelUpload(buffer);
  } catch (e) {
    if (!(e instanceof Gstr2bLayoutError)) throw e;
    return NextResponse.json({
      error:        `This looks like a GSTR-2B from the GST portal, but it could not be read safely. ${e.message}`,
      code:         e.code,
      sheet:        e.sheet,
      missing:      e.missing,
      headingsSeen: e.headingsSeen,
    }, { status: 422 });
  }

  // Drop old temp table
  if (connection.uploadedFile?.tableName) {
    await dropTempTable(connection.uploadedFile.tableName).catch(() => {});
  }

  const sampleSize = Math.min(parsed.rows.length, 100);
  const detectedMappings = parsed.headers.map((header: string) => {
    const sampleValues = parsed.rows.slice(0, sampleSize).map((r: Record<string, unknown>) => r[header]);
    const skipResult = shouldSkipColumn(header, sampleValues);
    if (skipResult.skip) {
      return { originalName: header, canonicalName: null, confidence: 0,
        detectionMethod: "skipped" as const, skip: true, skipReason: skipResult.reason };
    }
    return { ...mapColumn(header, sampleValues), skip: false };
  });

  // Store new file data as PENDING
  await prisma.erpConnection.update({
    where: { id: params.id },
    data: {
      status: "PENDING",
      schemaCacheJson: JSON.stringify({
        _pending: true, fileName: file.name, mimeType: file.type,
        sizeBytes: file.size, rowCount: parsed.rowCount, rows: parsed.rows, headers: parsed.headers,
      }),
    },
  });

  return NextResponse.json({
    connectionId: params.id, detectedMappings, preview: parsed.rows.slice(0, 5), rowCount: parsed.rowCount,
    ...(parsed.recognisedLayout === "GSTR_2B_PORTAL" ? { notes: parsed.notes ?? [], gstr2b: parsed.gstr2b } : {}),
  });
}
