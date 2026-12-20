# Demo CA firm

One fictional Ahmedabad CA practice, **Kothari Desai & Associates**, with eight
clients and seven months of books (April to October 2026). It exists so a live
demo runs on data that looks and behaves like a real practice, and so the product
can be tested against a known answer.

**Honesty rule.** Every name, GSTIN and amount here is generated. Say so when you
show it: "this is a demo practice with generated data; next I'd like to run it
on one of your months." Never present it as a real client's data.

## What is real and what is generated

| Real (official sources) | Generated |
|---|---|
| HSN codes and descriptions, from the GST portal's HSN master (`tools/gstr1-check/data/hsn-master.json`) | Every business name, city pairing, amount |
| GST rates on the two-slab structure in force since 22 Sep 2025 (5% / 18%) | GSTINs: valid format and check digit, random PANs, belong to nobody |
| State codes, place-of-supply rules, GSTR-1 and GSTR-2B layouts | Filing dates, payment timing, sales returns |
| GSTR-1 due date (11th) and when a late filer lands in the next 2B | |

Spot-check before a demo: rates for three items you are unsure of (pharma 3004,
textiles 5407, grocery 1905) against the current CBIC notification.

## The eight clients

| Client | What | Turnover | Ledger rows | What it shows |
|---|---|---|---|---|
| Shree Umiya Hardware & Sanitation | Wholesale hardware, Ahmedabad | ₹14.2 Cr | 4,987 | **The GSTR-1 story.** About 220 HSN lines a month, two buyers cancelled mid-year and still billed, a mistyped GSTIN, an HSN problem every month from June, one Rajasthan buyer charged CGST+SGST. Plus a late-filing brass supplier, two bills never filed, one bill in 2B not in books, one bill paid twice. |
| Navkar Electricals | Electrical distributor, Rajkot | ₹6.4 Cr | 1,821 | One cancelled buyer from July, a short HSN, one supplier never filed |
| Vrundavan Synthetics Pvt Ltd | Fabric manufacturer, Surat | ₹22.5 Cr | 1,595 | Bills never filed, one purchase bill entered twice |
| Medilink Pharma Distributors | Pharma stockist, Vadodara | ₹9.1 Cr | 2,898 | Expiry returns (credit notes), a mistyped GSTIN, a late filer, a consignment billed but never received |
| Precitech Auto Components Pvt Ltd | Auto parts, Sanand | ₹31.0 Cr | 1,279 | Late-filing castings supplier, Pune hotel bill (credit not available), a bill paid twice |
| Polyform Moulders LLP | Plastic moulding, Vapi | ₹7.3 Cr | 1,421 | Mostly clean: one supplier never filed |
| Codecraft Infosystems Pvt Ltd | IT services, Gandhinagar | ₹4.1 Cr | 326 | Cloud bill never booked, Bengaluru hotel bill, two blocked credits under 17(5) |
| Annapurna Super Mart | Grocery retail, Anand | ₹3.2 Cr | 725 | Almost all B2C, daily counter sales, one supplier never filed |

Clean months matter as much as problem months: 29 of the 56 client-months show
no findings at all, which is what a real well-run month looks like.

## Files per client

- `ledger-apr-oct-2026.csv`: Tally-style voucher register (sales, purchases,
  credit notes, payments, receipts, salaries, electricity, bank charges), with
  CGST / SGST / IGST / Total GST columns
- `gstr1/2026-MM.json`: GSTR-1 in the portal JSON layout (B2B, B2CS, CDNR, HSN B2B/B2C)
- `gstr2b/2026-MM.csv`: GSTR-2B B2B invoices with supplier filing date and period
- `buyer-gstin-status.csv`: what the portal's Search Taxpayer would show per buyer

`data/answer-key.json` lists all 54 planted problems with the module expected
to catch each. Keep it to yourself: it is the test, not the demo.

## Using it

**Load into a demo account** (you run this; it writes to whatever `DATABASE_URL` points at):

```bash
# 1. Sign up a separate demo account in the app, name the org e.g. "Demo practice"
# 2. Dry run: shows the database host and account, writes nothing
DATABASE_URL=... npx tsx demo-firm/load-demo.ts --email <demo account email>
# 3. Load (re-running replaces, never duplicates)
DATABASE_URL=... npx tsx demo-firm/load-demo.ts --email <demo account email> --yes
# Remove again
DATABASE_URL=... npx tsx demo-firm/load-demo.ts --email <demo account email> --unload --yes
```

Then Practice, pick a client, Run investigation (October 2026 by default). Each
client's 2B files are attached to that client's book, so late-filer history works.

**GSTR-1 checker:** open `~/Desktop/GSTR1-Check.html`, drop
`data/shree-umiya-hardware/gstr1/2026-10.json`, mark the two cancelled buyers
from `buyer-gstin-status.csv`.

**Regenerate and test** (deterministic, same seed gives the same files):

```bash
node demo-firm/generate.mjs        # writes data/
node demo-firm/check-gstr1.mjs     # checker vs answer key: 34/34, 0 false flags
npx tsx demo-firm/run-engine.ts    # 2B + duplicate checks vs answer key: 18/18, 0 unexplained
```

## What the product does not catch yet (say so if asked)

- **Blocked credit under 17(5)** (staff catering, club membership): 2B shows it as
  available, only a review of the expense heads catches it. Two planted, zero caught.
- **A bill entered twice** shows only as the month's total difference, not named.
- **Attaching a 2B to a specific client** works through the loader only. A CA
  uploading through the app today still creates a separate 2B connection, which
  stops the investigation once two clients have one for the same month.
- The GSTR-1 checker is a separate page, not yet inside AcctQAI (milestone 15 Dec).
