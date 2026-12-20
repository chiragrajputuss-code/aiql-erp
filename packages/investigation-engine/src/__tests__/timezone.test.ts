// Timezone independence of the investigations.
//
// The same ledger must give the same findings on a laptop in India, a server
// in UTC and a server in California, whether dates arrive as text from a file
// or as Date objects from a Postgres DATE column (midnight UTC, not local
// midnight). All data here is synthetic.

import { describe, it, expect, afterAll } from "vitest";
import { GST_VENDOR_ITC } from "../investigations/gst-vendor-itc";
import { DUPLICATE_PAYMENT } from "../investigations/duplicate-payment";
import { Capability } from "../capabilities";
import type { BusinessContext, InvestigationPeriod } from "../context";
import type { Finding } from "../types";

// janOffset = getTimezoneOffset() in January, used to prove the zone switch
// took effect (otherwise every zone would silently run as the machine's own).
const ZONES = [
  { tz: "UTC",                 janOffset: 0 },
  { tz: "Asia/Kolkata",        janOffset: -330 },
  { tz: "America/Los_Angeles", janOffset: 480 },
  { tz: "Pacific/Auckland",    janOffset: -780 },
];

const ORIGINAL_TZ = process.env.TZ;
afterAll(() => {
  if (ORIGINAL_TZ === undefined) delete process.env.TZ;
  else process.env.TZ = ORIGINAL_TZ;
});

async function inZone<T>(zone: { tz: string; janOffset: number }, fn: () => Promise<T>): Promise<T> {
  process.env.TZ = zone.tz;
  expect(new Date(2026, 0, 15).getTimezoneOffset()).toBe(zone.janOffset);
  return fn();
}

type Shape = "text" | "database";
const SHAPES: Shape[] = ["text", "database"];
const two = (n: number) => String(n).padStart(2, "0");

// A date and an amount the way each source hands them over: a file gives
// text, the database gives a Date at midnight UTC and a numeric object.
function date(shape: Shape, y: number, m: number, d: number): unknown {
  return shape === "text" ? `${two(d)}/${two(m)}/${y}` : new Date(Date.UTC(y, m - 1, d));
}
function amount(shape: Shape, n: number): unknown {
  return shape === "text" ? n.toFixed(2) : { toString: () => n.toFixed(4) };
}

function row(shape: Shape, over: { voucher: string; on: [number, number, number]; vendor: string; ref: string; rs: number }): Record<string, unknown> {
  return {
    transaction_date: date(shape, ...over.on),
    voucher_type:     over.voucher,
    account_name:     over.voucher === "Purchase" ? "Purchases" : "Bank",
    account_group:    over.voucher === "Purchase" ? "Purchase Accounts" : "Bank Accounts",
    description:      null,
    vendor_name:      over.vendor,
    party_name:       null,
    reference_number: over.ref,
    debit_amount:     amount(shape, 0),
    credit_amount:    amount(shape, 0),
    net_amount:       amount(shape, over.rs),
    tax_amount:       over.voucher === "Purchase" ? amount(shape, over.rs * 0.18) : null,
  };
}

// The month the way the web app builds it (local midnights, inside the zone).
function month(year: number, m: number): InvestigationPeriod {
  return { month: m, year, label: `${two(m)}-${year}`, start: new Date(year, m - 1, 1), end: new Date(year, m, 0) };
}

function context(glRows: Record<string, unknown>[], period: InvestigationPeriod): BusinessContext {
  return Object.freeze({
    organizationId: "org-test", connectionId: "conn-test", period,
    snapshotId: "CTX-TEST", resolvedAt: new Date(), profileId: "indian-sme-default",
    isStale: false, dataAsOf: null,
    capabilities: new Set<Capability>([Capability.GENERAL_LEDGER, Capability.INPUT_TAX_CREDIT]),
    gl: { getRawRows: async () => glRows, getConnectionId: () => "conn-test", getPeriodStart: () => null, getPeriodEnd: () => null },
    itc: { getRows: async () => [], getTrailingRows: async () => [], getConnectionId: () => "conn-test" },
    vendorCompliance: null,
  });
}

// What a finding says, without the raw evidence rows (those legitimately
// differ between the text and database shapes).
function digest(findings: Finding[]) {
  return findings.map((f) => ({
    code: f.code, severity: f.severity, title: f.title, impactRs: f.impactRs,
    evidence: f.evidence.map((e) => ({ description: e.description, amountRs: e.amountRs, references: e.references })),
  }));
}

function books(shape: Shape): Record<string, unknown>[] {
  return [
    // Purchases on both edges of October and just outside it.
    row(shape, { voucher: "Purchase", on: [2026, 9, 30],  vendor: "Example Pipes", ref: "SEP-LAST",  rs: 10_000 }),
    row(shape, { voucher: "Purchase", on: [2026, 10, 1],  vendor: "Example Pipes", ref: "OCT-FIRST", rs: 20_000 }),
    row(shape, { voucher: "Purchase", on: [2026, 10, 31], vendor: "Example Pipes", ref: "OCT-LAST",  rs: 40_000 }),
    row(shape, { voucher: "Purchase", on: [2026, 11, 1],  vendor: "Example Pipes", ref: "NOV-FIRST", rs: 50_000 }),
    // A bill paid twice, the repeat going out on the last day of October.
    row(shape, { voucher: "Payment", on: [2026, 10, 20], vendor: "Sample Steel", ref: "SS-77", rs: 68_000 }),
    row(shape, { voucher: "Payment", on: [2026, 10, 31], vendor: "Sample Steel", ref: "SS-77", rs: 68_000 }),
    // A bill paid twice, the repeat going out on the first day of November.
    row(shape, { voucher: "Payment", on: [2026, 10, 25], vendor: "Demo Chemicals", ref: "DC-12", rs: 31_000 }),
    row(shape, { voucher: "Payment", on: [2026, 11, 1],  vendor: "Demo Chemicals", ref: "DC-12", rs: 31_000 }),
  ];
}

async function run(shape: Shape, m: number) {
  const ctx = context(books(shape), month(2026, m));
  return digest([...await GST_VENDOR_ITC.run(ctx), ...await DUPLICATE_PAYMENT.run(ctx)]);
}

describe("findings do not depend on the machine's timezone", () => {
  for (const zone of ZONES) {
    for (const shape of SHAPES) {
      it(`${zone.tz}, ledger from ${shape}: October holds exactly October's rows`, () => inZone(zone, async () => {
        const october = await run(shape, 10);

        const notFiled = october.find((f) => f.code === "GST-ITC-002")!;
        expect(notFiled.evidence.map((e) => e.references[0]).sort()).toEqual(["OCTFIRST", "OCTLAST"]);
        expect(notFiled.impactRs).toBe(10_800); // 18% of 20,000 + 40,000

        const dup = october.find((f) => f.code === "DUP-PAY-001")!;
        expect(dup.impactRs).toBe(68_000); // Sample Steel only; Demo Chemicals belongs to November
        expect(dup.evidence.map((e) => e.references[0])).toEqual(["Sample Steel"]);
      }));

      it(`${zone.tz}, ledger from ${shape}: the neighbouring months get their own rows and no others`, () => inZone(zone, async () => {
        const september = await run(shape, 9);
        expect(september.find((f) => f.code === "GST-ITC-002")!.evidence.map((e) => e.references[0])).toEqual(["SEPLAST"]);
        expect(september.find((f) => f.code === "DUP-PAY-001")).toBeUndefined();

        const november = await run(shape, 11);
        expect(november.find((f) => f.code === "GST-ITC-002")!.evidence.map((e) => e.references[0])).toEqual(["NOVFIRST"]);
        expect(november.find((f) => f.code === "DUP-PAY-001")!.evidence.map((e) => e.references[0])).toEqual(["Demo Chemicals"]);
      }));
    }
  }

  it("every timezone and both shapes produce one identical set of findings", async () => {
    const seen = new Set<string>();
    for (const zone of ZONES) {
      for (const shape of SHAPES) {
        await inZone(zone, async () => {
          seen.add(JSON.stringify([await run(shape, 9), await run(shape, 10), await run(shape, 11)]));
        });
      }
    }
    expect(seen.size).toBe(1);
  });
});

describe("the 30-day duplicate window counts calendar days", () => {
  // No shared reference, so only the date window can link the two payments.
  const pair = (shape: Shape, second: [number, number, number]) => [
    row(shape, { voucher: "Payment", on: [2026, 10, 5], vendor: "Sample Steel", ref: "A-1", rs: 15_000 }),
    row(shape, { voucher: "Payment", on: second,        vendor: "Sample Steel", ref: "B-2", rs: 15_000 }),
  ];

  for (const zone of ZONES) {
    for (const shape of SHAPES) {
      it(`${zone.tz}, ledger from ${shape}: 30 days apart is inside, 31 is outside`, () => inZone(zone, async () => {
        // 5 Oct to 4 Nov 2026 is 30 days. Clocks go back in Los Angeles on
        // 1 Nov, so in elapsed time it is 30 days and one hour there.
        const inside = await DUPLICATE_PAYMENT.run(context(pair(shape, [2026, 11, 4]), month(2026, 11)));
        expect(inside.map((f) => f.code)).toEqual(["DUP-PAY-002"]);

        const outside = await DUPLICATE_PAYMENT.run(context(pair(shape, [2026, 11, 5]), month(2026, 11)));
        expect(outside).toHaveLength(0);
      }));
    }
  }
});
