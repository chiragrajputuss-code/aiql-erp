# Subject: AcctQAI as seen by Indian CA firms, and the go-to-market plan

## The owner's request, in their words
> "run a reviewer panel on this plan considering what CA firms (different different firms) sitting in a room and talk about this product, what they would like to really have in this what they feel real pain point and what they really would like if talked about?"

**This panel is simulated.** Its personas are not real CAs and its output is not customer evidence. Its job is to sharpen the questions the owner asks real CA firms, and to rank what to pitch and build next. Every claim about what CAs "want" is a hypothesis until a real firm says it.

## What AcctQAI is
A GST checking tool for Indian CA firms. It works on the files Tally and the GST portal already produce. The CA team uses it, every decision stays with the CA, and it never replaces a CA. The client report goes out under the CA firm's name.

### Built and working today (verified on generated data)
- **GSTR-1 pre-upload checker.** A single local HTML page that runs on the laptop and uploads nothing. It reads portal JSON, Excel and Tally XML (beta). It names the bills and HSN lines the portal will drop or flag: cancelled buyer GSTIN, mistyped GSTIN, short or unknown HSN, CGST+SGST charged on an inter-state sale, and so on. It is **not inside the main app yet**.
- **GL vs GSTR-2B reconciliation, per client per month, in the web app.** Flags suppliers who never filed (ITC at risk). Recognises habitual late filers ("expected next period, do not reject in IMS"). Finds bills in 2B that are not in the books ("ask the client; book it, or reject in IMS").
- **Duplicate payment detection.**
- **Practice page** showing all clients and their findings.
- **Client "Health Check" PDF** under the CA firm's name, with draft follow-ups to vendors.
- **Plain-English and Hindi queries** over Tally, Zoho Books or uploaded ledgers.
- Hosted on AWS Mumbai. Names and amounts are masked before any LLM call. Uploaded tables are deleted after 90 days.

### Not built
- GSTR-9 Table 8 (annual ITC reconciliation)
- Section 17(5) blocked credit
- OCR or data entry from paper bills
- An IMS screen
- GSTR-3B preparation or filing
- Notice-reply support
- Any filing at all (the firm keeps its filing software)
- Attaching a 2B to a specific client through the app UI (only a loader script does this today)

## Real evidence so far: one interview (CA1, 22 Nov 2026, a practising GST CA)
- **GSTR-1:** trading clients with 400-500 HSN lines and about 100 buyers. A few wrong HSN codes or cancelled buyer GSTINs make the totals mismatch after upload, and the team removes bills one at a time and re-uploads. "Happens every time" ("har baar").
- **GSTR-9 Table 8:** 30-60 minutes per client.
- Paper bills are entered into Tally by hand.
- **IMS:** accept and reject are decided by hand; genuine invoices are sometimes rejected by mistake.
- They asked their software vendors to fix the upload problem. Nobody did.
- **Objection:** "Why pay for solving just one pain point? Why pay different subscriptions? I want everything in one tool."
- Not yet asked: their client ceiling, fee per client, current software spend.

## The plan under review
1. Interview 10 CA firms on one question: step by step, how many minutes one client takes, and where the hours go. Tools: a Hindi "hours" slide deck, a one-page "field note" from firm 1, and a 15-minute demo on a generated 8-client demo practice.
2. Then run one real client month: the GSTR-1 checker on the CA's own laptop, and the app with the firm's permission.
3. Offer to "run it for them".
4. Pitch: "one client's whole month in one place": GSTR-1 pre-check, 2B vs books including IMS guidance, duplicate payments, and the client report.
5. Next build options being weighed:
   - GSTR-1 checker inside the app (the "one login" story)
   - GSTR-9 Table 8 (GSTR-9 for FY 2025-26 is due 31 Dec 2026)
   - a client-specific 2B upload screen
6. 90-day verdict on 28 Feb 2027, scored on four counts: interviews done, firms with a real file tested, firms using it monthly, firms paying.

## What the owner wants from the panel
CA firms of different kinds, sitting in a room, talking honestly about:
- which pains are real, and which are "normal work" they would never pay to fix
- what they would actually pay for, how much, and instead of what
- what they would want if someone simply asked them
- what they would reject, distrust or ignore in this product and pitch
- what they would need to see before uploading a client's data

## Required ending of the synthesis
- A ranked list: what to **pitch** next and what to **build** next, with reasons.
- A list of **questions to validate in real CA interviews**, in plain words, each one usable as-is in a conversation in Hindi or English.
