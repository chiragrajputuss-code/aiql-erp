# 20 midfirm: questions (round a)

Critic role: a mid-size, multi-partner CA firm (audit + GST + ITR). Written 2026-12-16.
Reads: `00_subject.md`, `01_register.md`, the baseline files, and the product code where a claim could be checked cheaply.

**Simulation warning.** The voice below is SIMULATED. Nothing a "partner" says here is customer evidence. Every "we want X" is a hypothesis with a question attached in section 3. The only real evidence is one interview (CA1), with a small GST-heavy practice, not a mid firm.

**Tags.** [measured] given to the panel. [verified] checked, URL or repo file given. [computed] arithmetic shown. [estimate] a labelled guess. [claim] quoted from the subject or baseline, not checked.

---

## Who is speaking (simulated persona)

> "I am one of three partners in a 25-person firm in Ahmedabad (it could be Pune). Our clients are manufacturers and private limited companies, ₹10 to 100 Cr turnover. We do statutory audit, tax audit, GST and ITR. Below the partners there are two or three managers, then semi-seniors and article assistants. Articles leave when their term ends, so every year I am teaching GST reconciliation to people who will be gone in two or three years. I decide on software with my partners, not alone, and our office manager or an outside IT person asks the security questions. I do not care about AI. I care about three things: will my manager sign off faster, will my firm's name be safe, and what does it replace."

Every client in this persona's range files GSTR-9, and all of them are above the ₹5 Cr line for GSTR-9C [verified: GSTR-9 required above ₹2 Cr, GSTR-9C above ₹5 Cr, FY 2025-26, https://www.caclubindia.com/articles/gst-annual-return-for-fy-2025-26-eligibility-and-last-date--56798.asp]. So December, for this firm, is 9 and 9C season, and it overlaps with the start of statutory audit planning for the March year-end [estimate].

---

## 0. Cheap checks I ran now

| # | What I checked | Result | Tag | Source | Affects |
|---|---|---|---|---|---|
| K1 | Can a 25-person firm put its staff into one practice? | Every signup creates a new organisation. The team page lists existing members and changes their role (ADMIN, MEMBER, VIEWER). I found no invite path that adds a second person to an existing firm. The owner should confirm there is no admin-side way. | [verified, code read] | `apps/web/src/app/api/auth/signup/route.ts` L60; `apps/web/src/app/(dashboard)/settings/team/page.tsx`; `apps/web/src/components/settings/team-table.tsx` L19-27 | CL-12, ASM-021 |
| K2 | Can a manager review findings before the client PDF goes out? | The PDF export takes every finding of the CURRENT run, with no review, exclude or approve step. The only per-finding human action is a disposition ("recovered" / "not_an_issue") on resolved findings, with a timestamp and no user id. Runs record `triggeredBy` as "user" or "cron", not which user. | [verified, code read] | `apps/web/src/app/api/v1/investigations/report/export/route.ts` L48-50; `packages/db/prisma/schema.prisma` InvestigationRun, InvestigationFinding; `.../findings/[id]/disposition/route.ts` L39 | CL-02, CL-13, ASM-024, ASM-025 |
| K3 | Is the Health Check PDF fully under the firm's name? | Header and "Prepared by" use the firm's brand name. But the body sentence reads "AcctQAI has identified Rs X for this client", the footer says "with AcctQAI (acctqai.com)", and the file name is `AcctQAI-Health-Check-<period>.pdf`. The summary paragraph is the LLM-narrated board summary when one exists. The footer tells the reader (the client) to "verify each finding against source documents before acting". There is no scope line (what was not checked, e.g. 17(5)), no "reviewed by", and no data-as-of line. The hero number adds "at risk" and "opportunity" into one "identified this month" figure. | [verified, code read] | `apps/web/src/lib/audit-report-pdf.ts` L95-127, L233-242; export route L71, L113-127 | CL-02, CL-13, ASM-024 |
| K4 | Can findings or evidence leave the app as Excel for working papers? | The investigations API returns only `application/pdf`. I found no Excel or CSV export of findings or evidence rows. | [verified, code read] | `apps/web/src/app/api/v1/investigations/report/export/route.ts` L130; route listing of `api/v1/investigations` | ASM-025 |
| K5 | What data does GSTR-9 Table 8 for FY 2025-26 need? | 8A = ITC in GSTR-2B for FY 2025-26 documents, from 2B of FY 2025-26 **and** of FY 2026-27 up to 30 Nov 2026; non-editable. 8B = GSTR-3B Table 6B. 8C = FY 2025-26 credit taken in next year's 3B up to 30 Nov 2026. 8D = 8A minus (8B + 8C), to be explained. Typical 8D causes: blocked credit (8F), credit notes, timing, previous-year ITC wrongly in 6B instead of 6A1, reclaims in 6B instead of 6H, RCM in 6B, excess credit. | [verified] | https://www.taxmann.com/post/blog/itc-in-gstr-9-table-8a-8c-13 | CL-19, CL-30, ASM-017 |
| K6 | How many months of 2B does a Table 8 job touch? | Apr 2025 to Mar 2026 (12) plus Apr to Nov 2026 (8) = 20 monthly 2Bs per GSTIN | [computed] from K5 | | CL-30 |
| K7 | Would AcctQAI still hold FY 2025-26 monthly data in December 2026? | Uploaded tables are deleted after 90 days [claim subject L18]. The schema comment confirms raw monthly tables expire and only a per-vendor filing record survives. So a firm that ran AcctQAI monthly through FY 2025-26 would have to re-upload all 20 months for an annual view. | [verified, code read] | `packages/db/prisma/schema.prisma` L379-382 (VendorComplianceRecord comment) | CL-30, ASM-017, ASM-028 |
| K8 | Due date and late fee for this persona's clients | GSTR-9 and 9C for FY 2025-26 due 31 Dec 2026. Late fee above ₹20 Cr turnover: ₹200 a day (CGST + SGST), capped at 0.50% of state turnover. | [verified] | https://www.caclubindia.com/articles/gst-annual-return-for-fy-2025-26-eligibility-and-last-date--56798.asp | Scenario |
| K9 | GSTR-9C is self-certified (no CA certificate) since FY 2020-21 | Most sources agree; one disagrees | [verified, with one conflicting source] | https://www.taxmann.com/post/blog/gstr-9-applicability ; https://cleartax.in/s/gst-reconciliation-statement-gstr-9c | 9C is preparation work, not attest work, so the firm bills it as a service, not a certificate |
| K10 | When is UDIN mandatory for a CA's document? | All certificates (from 1 Feb 2019), GST and tax audit reports (1 Apr 2019), all other attest functions (1 Jul 2019) | [verified] | https://www.icai.org/post/15505 ; https://udin.icai.org/faqs | A "Health Check" on firm letterhead is not obviously attest work, but a partner will ask whether it reads like one (Q-MF-21) |
| K11 | Audit trail is already an audit topic for this firm | Rule 11(g) requires the statutory auditor of a company to report whether the accounting software has an audit trail, operated all year, not tampered with, preserved. First year FY 2023-24. | [verified] | https://www.taxmann.com/post/blog/faqs-statutory-auditors-duty-to-report-audit-trails ; https://assets.kpmg.com/content/dam/kpmgsites/in/pdf/2025/09/chapter-2-trends-in-audit-trail-reporting.pdf.coredownload.pdf | A firm that reports on its clients' audit trails will ask about AcctQAI's own (who ran, who changed, who approved). K2 shows there is little |
| K12 | What the firm already pays: Tally Prime Gold licence ₹67,500 + GST; Gold TSS renewal about ₹13,500 a year + GST | [verified] | https://tallysolutions.com/business-guides/tallyprime-total-cost-of-ownership-india/ ; https://tipl.tallysolutions.com/renew-tss | Price anchor (ASM-047) |
| K13 | A GST return package that already lists GSTR-9/9C and 2A/2B vs books reconciliation: Gen GST, indicative ₹7,000 to ₹15,000 (unofficial listings, they disagree) | [verified, unofficial] | https://www.capterra.in/software/186471/gen-gst-software ; https://www.getapp.com/all-software/a/gen-gst-software/ ; https://bs.icai.org/saginfotech-2/ | ASM-017, ASM-040: the 9/9C slot already has a cheap paid tool in many firms |
| K14 | DPDP Rules 2025: notified Nov 2025; security safeguards, breach reporting and retention duties apply about 18 months later (around May 2027) | [verified] | https://yourstory.com/2025/11/digital-personal-data-protection-dpdp-rules-2025-rollout-over-18-months ; https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc20251117695301.pdf | A mid firm's IT person will ask for a processing agreement and a retention statement now, before the duties bite |
| K15 | Finding volume a manager would review | Demo: 60 findings from 18 checkable planted problems = 3.3 findings per problem [computed: 60 / 18]; 60 findings over 56 client-months = about 1.07 per client-month [computed: 60 / 56]. For 80 monthly GST clients that is about 86 findings a month [computed: 80 x 1.07, real rate unknown] | [computed] from [measured] and README L37 [claim] | | ASM-025, review load |

---

## 1. Claim re-examination

For each claim: the cheapest check now, the assumptions under it, and what evidence would settle it.

### CL-02. The CA keeps every decision; the report goes out under the firm's name
- **Check run:** K2, K3. The firm's name is on the header. But nothing in the product makes the CA decide anything before the PDF exists: no review gate, no exclusion, no sign-off, no record of which user did what. The body text names AcctQAI and the file name starts with "AcctQAI".
- **Under it:** ASM-024 (firm wants the PDF), ASM-025 (output goes to working papers as-is), ASM-021 (team and review fit).
- **What breaks if false:** "Every decision stays with the CA" is a policy sentence, not a product behaviour. A manager who forwards the PDF without review has let the tool decide. For my firm that is a liability, not a feature.
- **Settles it:** A real manager in a real firm reviews one client month, strikes the findings they disagree with, and the PDF that goes out contains only what they approved, with their name on it.
- **Partner voice (simulated):** "If my article can press one button and send a branded document to my client, I will not let anyone have that button."

### CL-08. GL vs 2B reconciliation flags non-filing suppliers
- **Check run:** none possible without a real file. 18/18 planted, 60 findings, 0 unexplained [measured]; generated data only; 0 real files [measured].
- **Under it:** ASM-027 (firm holds the ledger and 2B monthly), ASM-030 (correct on real books), ASM-040 (2B recon is free elsewhere).
- **Midfirm angle:** my manufacturing clients book purchases through GRN and purchase vouchers, often with multiple GSTINs, branch transfers, RCM, imports with IGST on bill of entry, and capital goods [estimate]. Demo ledgers are 326 to 4,987 rows over 7 months [claim README]. A ₹40 Cr manufacturer may have several thousand purchase lines a year [estimate]. Nothing tells me the matcher holds at that volume or with those voucher types.
- **Settles it:** one real manufacturer's month with RCM, imports and two GSTINs, and the count of findings the manager accepted (Q-MF-30).

### CL-10. Bills in 2B not in books, with "book it, or reject in IMS"
- **Check run:** the relabel followed CA1's correction [claim meeting]. No real-file check.
- **Midfirm angle:** at my clients the "not in books" bill is usually goods in transit, a GRN pending at the factory gate, or a bill sitting with the purchase department [estimate]. "Reject in IMS" on a bill the factory simply has not booked yet loses real credit. The advice must say "ask first", and the decision belongs to the client, not my firm.
- **Under it:** ASM-025, ASM-031 (IMS advice is safe; notices area).
- **Settles it:** on 3 real client months, how many "not in books" bills turned out to be timing (booked next month) vs. not the client's (Q-MF-31).

### CL-11. Duplicate payment detection works
- **Check run:** inside the 18/18 [measured]; a bill entered twice is shown only as a month-level total difference, not named [measured].
- **Under it:** ASM-026 (we see payment data). For statutory audit clients I do get the full Tally data including bank [estimate]. For GST-only clients I may get only the purchase register.
- **Midfirm angle:** for an audit client, duplicate payments are an audit finding, not a GST finding. It belongs in my audit working papers and my management letter, not in a "GST health check".
- **Settles it:** Q-MF-26 asked of a mid firm: which clients send full Tally data, and would a duplicate payment go into the audit file or the client letter.

### CL-12. Practice page shows all clients and findings
- **Check run:** K1. I found no way for a second staff member to join the firm's account. There is no client-to-staff assignment, no "reviewed by", no status per client per month.
- **Under it:** ASM-021.
- **What breaks:** for a 25-person firm the practice page is a one-person page. Standardising across the team is impossible as built.
- **Settles it:** the owner confirms whether a second user can join an organisation today (Q-MF-21); a mid firm says who should see what (Q-MF-22).

### CL-13. Health Check PDF under the firm's name with vendor follow-ups
- **Check run:** K3. The vendor follow-up drafts are not in the PDF code I read; they may live elsewhere. The PDF has no scope statement and no reviewer.
- **Under it:** ASM-024, ASM-038 (who chases vendors).
- **Liability reading (simulated partner):** "A document on my letterhead that says 'Rs 4,20,000 identified this month' is a statement by my firm. If 17(5) blocked credit was not checked [measured: 0 of 2 caught] and the letter does not say so, my client reads 'ITC checked'. If the client later gets a notice on blocked credit, the client will hold up my letter. I would send this only after a manager has edited it, with a scope paragraph, and without the vendor's name in the body."
- **Settles it:** show the actual PDF to 3 partners and ask Q-MF-18 and Q-MF-19.

### CL-17. 2B attaches to a client only through the loader script
- **Check run:** README L86-88 [claim]: in-app 2B upload creates a separate connection, and a second client's 2B for the same month stops the investigation.
- **Under it:** ASM-022, ASM-023.
- **Midfirm angle:** a firm my size does 20 to 80 clients a month [estimate]. A tool that needs the founder to run a script per client is not a tool; it is a service.
- **Settles it:** Q-MF-08 (the owner runs the two-client test through the UI).

### CL-19. CA1: GSTR-9 Table 8 takes 30-60 min per client
- **Check run:** one interview, a small GST-heavy practice, not a mid firm [claim]. K5 shows Table 8 for FY 2025-26 needs 20 months of 2B and the next year's 3B.
- **Under it:** ASM-017, ASM-019.
- **Midfirm angle:** 30-60 minutes is plausible for a trading client with few suppliers. For a ₹40 Cr manufacturer with imports, RCM and capital goods I would guess half a day to a day of a semi-senior plus manager review [estimate, to be measured].
- **Arithmetic on CA1's number:** 60 clients x 30-60 min = 30 to 60 hours a season [computed]. Even saving half is 15 to 30 hours [computed], worth about ₹4,500 to ₹9,000 at ₹300 an hour of semi-senior time [computed from an estimate of ₹300/hour]. On CA1's number, Table 8 is not a purchase for a firm my size. It becomes one only if the big-client time is several hours (Q-MF-01).
- **Settles it:** minutes measured on the last real big client, by role (Q-MF-01, Q-MF-19).

### CL-26. Plan: run one real client month
- **Check run:** 0 real files [measured]; deploy and demo load not verified [measured]; 2B attach UI not built (CL-17).
- **Under it:** ASM-022, ASM-023, ASM-027, ASM-042 (hosted data).
- **Midfirm angle:** my firm will not send a client's ledger to a sole developer's web app without (a) the client's consent or the engagement letter covering it, (b) a written note of where data sits, who can see it, when it is deleted, and (c) what leaves India. CL-15 says masked text goes to LLM providers [claim CLAUDE.md]; register C-18.
- **Settles it:** one firm agrees to the month, in writing, after reading a one-page data note (Q-MF-24).

### CL-30. Build option: GSTR-9 Table 8
- **Check run:** K5, K6, K7, K8. 15 days to the due date [computed F5]. Table 8 needs data the product does not read (GSTR-3B, the 8A document download) and data the product deletes after 90 days (the monthly 2Bs).
- **Under it:** ASM-017, ASM-053, ASM-062.
- **Verdict (simulated partner):** "Not for this December. Ask me in October 2027, with something I can test on last year's numbers in September."
- **Settles it:** Q-MF-01, Q-MF-02 asked in January, when the season is fresh and the pain is remembered.

### CL-31. Build option: client-specific 2B upload screen
- **Check run:** CL-17 bug [claim README].
- **Midfirm angle:** this is not a feature for us, it is the minimum for a firm to use the product without the founder. Of the three build options it is the only one that unblocks "firms using monthly" (CL-32).
- **Under it:** ASM-022, ASM-028.
- **Settles it:** a firm runs two clients for the same month without help (Q-MF-08).

### CL-32. 90-day verdict scored on four counts
- **Check run:** the verdict file's rule uses only payers and monthly users (verdict L15-21) [claim]; register C-2.
- **Under it:** ASM-064, ASM-028.
- **Midfirm angle:** "used monthly" assumes a monthly tool. My firm's most painful GST work is annual (9/9C) and audit-season (Clause 44, ITC reconciliation in the audit). Monthly use is the wrong yardstick for my kind of firm.
- **Settles it:** Q-MF-16, Q-MF-17.

### CL-37. Capacity thesis: hidden hours worth paying for
- **Under it:** ASM-018, ASM-019, ASM-020.
- **Midfirm angle:** my ceiling is not checking hours. It is manager bandwidth and staff turnover [estimate]. A tool that saves article hours but adds manager review hours (K15: about 1 finding per client-month to check) makes my bottleneck worse.
- **Settles it:** Q-MF-04, Q-MF-05.

### CL-38. Product ready for a real client month
- **Check run:** K1, K2, K4, CL-17. Deploy unverified [measured].
- **Verdict:** not ready for a multi-person firm. Possibly ready for a founder-run month with one CA watching.
- **Settles it:** Q-MF-08, Q-MF-09.

### CL-40. 3+ firms paying by 28 Feb 2027
- **Under it:** ASM-029, ASM-047, ASM-048.
- **Midfirm angle:** my firm decides software at a partners' meeting, usually once a quarter or at the start of the financial year [estimate]. Statutory audit fieldwork for March year-ends runs roughly April to September; January to March is advance tax, TDS and audit planning [estimate]. Payment by 28 Feb from a firm my size needs one partner who championed it since December.
- **Settles it:** Q-MF-10, Q-MF-11.

---

## 2. Scenario walk: 18 December, GSTR-9 season

**Setting.** Friday 18 Dec 2026 [verified weekday by date arithmetic]. GSTR-9 FY 2025-26 due Thursday 31 Dec [verified K8]. 60 GSTR-9 clients, 22 pending. 14 calendar days including both ends, 2 Sundays (20, 27 Dec), so 12 working days [computed: 14 - 2], 11 if 25 Dec is taken off [computed]. 22 returns / 12 days = 1.8 returns a working day [computed]. Every one of these clients is above ₹5 Cr, so each also needs GSTR-9C [verified K8].

**The case.** A ₹40 Cr auto-parts manufacturer. Table 8: 8A (ITC per 2B) is ₹6.8 lakh more than 8B + 8C (ITC claimed in 3B, this year and up to 30 Nov next year). The manager has to explain the ₹6.8 lakh in Table 8D and decide what goes into 8E/8F, whether any credit must be reversed or paid with DRC-03, and what to tell the client.

Late fee if they miss by 10 days: ₹200 x 10 = ₹2,000 [computed from K8], far under the cap of 0.50% x ₹40 Cr = ₹20 lakh [computed]. The money at stake is not the late fee. It is the ₹6.8 lakh being read by the department as unclaimed or wrongly claimed credit, and the client's trust in the firm [estimate].

### 2a. Today (Excel, the portal, the ledger). All minutes are [estimate], to be replaced by measured numbers from Q-MF-01

| Step | Who | Minutes [estimate] | What they do |
|---|---|---|---|
| 1 | Article | 15-30 | Log in to the portal for the client (OTP to the client's phone, often a wait). Download the 8A document-level detail, or the 20 monthly 2Bs (K6) if the firm does not trust the 8A download. |
| 2 | Article | 15-30 | Get the purchase register for FY 2025-26 and Apr-Nov 2026 from the client's Tally (remote access or the client emails an export). |
| 3 | Article | 10-20 | Pull 3B Table 4A/6B figures for 12 months plus Apr-Nov 2026 for 8C, from the portal or the firm's filing tool. |
| 4 | Semi-senior | 60-120 | In Excel: clean GSTIN and invoice number formats, pivot by supplier GSTIN, VLOOKUP 2B against books. Several thousand lines for a manufacturer [estimate]. |
| 5 | Semi-senior | 60-180 | Explain the residual: credit notes, invoices dated FY 2025-26 but booked in Apr-Nov 2026 (8C), previous-year ITC sitting in 6B instead of 6A1, RCM in 6B, blocked credit (canteen, motor vehicles, gifts) under 17(5), capital goods, a supplier who filed late, invoices pending or rejected in IMS (K5). |
| 6 | Semi-senior | 15-30 | Ask the client's accounts person by phone or WhatsApp about 5-15 unexplained bills; wait for answers, often a day. |
| 7 | Manager | 30-60 | Review the bridge, challenge items, decide 8E/8F and whether a DRC-03 is needed. |
| 8 | Partner | 10-20 | Sign off on the position for any reversal and the client message. |
| | **Total** | **about 4 to 8.5 hours of people time** [computed: 215-490 min], spread over 2-3 days because of step 6 | |

Compare CA1's 30-60 minutes per client [claim]. **[CONTRADICTED / UNDEFINED]** The subject has one number for Table 8 from one small practice. For a manufacturer the guess above is 4-8x larger. Neither is measured. The scenario cannot be priced until Q-MF-01 is answered.

Where the time really goes (simulated partner): "Step 4 is boring but quick for a good semi-senior. Steps 5 and 6 are where the day goes, and step 7 is where my bottleneck is: two managers, 22 returns."

### 2b. With AcctQAI as it exists today (no Table 8 module)

| Step | What AcctQAI can do | Marker |
|---|---|---|
| 1-3 | Nothing. The product does not read the 8A download or GSTR-3B. | **[NO GAIN]** |
| Data load | The FY 2025-26 monthly tables are gone after 90 days even if the firm used the product monthly (K7). The owner would have to load 20 months of 2B plus the ledger, through the loader script (CL-17), for one client. | **[CONTRADICTED by the product: retention + loader-only attach]** |
| 4 | Per month, GL vs 2B: lists suppliers who never filed and bills in 2B not in books. Run 12-20 times, it gives a per-month list, not an annual bridge. It does not know which year the credit was taken in 3B. | Partial. **[UNDEFINED: does a monthly run tolerate invoices of one FY booked in another?]** |
| 5 | Does not catch 17(5) (0 of 2 [measured]). Does not separate 6A1/6B/6H mistakes (those are 3B-side errors). Does not bucket credit notes vs timing vs blocked. | **[NO GAIN]** on the hardest step |
| 6 | Vendor follow-up drafts exist [claim subject L16]; at my firm the client chases vendors, not us. | **[UNDEFINED: who sends them]** |
| 7 | No review screen, no sign-off, no Excel export of evidence (K2, K4). The manager re-does the bridge in Excel anyway. | **[NO GAIN]** |
| 8 | Health Check PDF is a monthly ITC letter, not a Table 8 explanation. | **[NO GAIN]** |

Net today: perhaps 30-60 minutes saved on step 4 for a firm that already has 20 months loaded [estimate], which in practice no firm will have. In this scenario AcctQAI today adds nothing the semi-senior's Excel does not already do, and costs a data-sharing decision in the busiest fortnight of the year.

### 2c. With an imagined Table 8 feature

What it would have to do, to be worth anything to my manager:
1. Read the 8A document-level download (Excel) and the purchase register for FY 2025-26 plus Apr-Nov 2026, and 3B figures for 8B/8C (typed in or from the portal's 3B download).
2. Produce an 8D bridge: ₹6.8 lakh split into buckets (credit notes, timing to 8C, not in books, books not in 2B, blocked under 17(5) by expense head, RCM or import misplaced in 6B, previous-year ITC in 6B), each bucket with the invoice list.
3. Let the manager mark each line "accepted / disagree / ask client", with their name.
4. Export to Excel in a working-paper layout the firm can file, and a short client query list.
5. Run on the laptop or delete the data the day the return is filed.

Time with it [estimate]: steps 4-5 drop from 2-5 hours to maybe 45-90 minutes; steps 1-3, 6 and 8 do not change; step 7 gets faster only if the bridge is trusted. About 2.5 to 5 hours per big client instead of 4 to 8.5 [computed from the estimates above]. Over 22 pending big clients that is roughly 30 to 75 hours saved in the last fortnight [computed: 22 x 1.5-3.5 h]. That is real in December, because the alternative is late nights and late fees.

**Markers on 2c:**
- **[UNDEFINED]** The subject has no design for reading 3B, the 8A download, or carrying a FY-crossing view.
- **[CONTRADICTED]** Building it now breaks "build only what a real file proved" (verdict rule 1) and misses the season: 15 days [computed F5] for a non-CA owner to build, test against real 8A files, and get a firm to trust it.
- **[NO GAIN vs. today's tools]** Gen GST and other return packages already list GSTR-9/9C preparation and 2A/2B vs books [verified K13]. The gap a Table 8 feature fills is the **explanation of 8D by bucket with invoice lists**. Whether existing tools already give that is unknown (Q-MF-03).
- The 17(5) bucket is the one the current engine misses (0 of 2 [measured]). A Table 8 bridge without 17(5) leaves the most dangerous bucket to the human.

### Which version would make the partner pay, and how much (simulated, to be tested)

- **2a (today):** nothing to buy.
- **2b (AcctQAI now):** would not pay. Would not upload client data in December for it.
- **2c (imagined Table 8):** would pay **only after testing it on last year's returns** (FY 2024-25, already filed, so the answer is known). Price talk from the persona: "A season tool is worth what I pay for my return software: five to fifteen thousand a year [anchored on K13, unofficial]. If it also does 9C turnover reconciliation and Clause 44 data for the tax audit, maybe twenty-five [estimate]. I will not pay per client." This is a hypothesis. Q-MF-13 tests it.
- **What would make the partners standardise (simulated):** "One way the whole team does Table 8 and 2B, the same Excel output for every client, so a new article learns one method and a manager reviews one layout. That is worth more to me than the hours."

---

## 3. Questions

One per assumption in my area (ASM-017 to 029, 053, 055, 062, 064), then extras. Hindi/English wording given where it is meant for a real interview. "Who" = owner | stakeholder interview | web check | spike.

| ID | Question | Why it matters | Tests | Who |
|---|---|---|---|---|
| Q-MF-01 | "Is saal ke sabse bade GSTR-9 client ka Table 8 karne mein kitna time laga? Article, semi-senior, manager: kisne kitne minute? Aur sabse chhote client ka?" (Ask for the last real client, by role.) | CA1's 30-60 min [claim] decides whether Table 8 is worth ₹5k or ₹50k a year to a firm. For a manufacturer it may be 4-8x more [estimate] | ASM-017, ASM-019; CL-19, CL-30 | stakeholder interview |
| Q-MF-02 | "Table 8 mein difference ka sabse common reason kya nikalta hai: credit note, timing, 17(5), 6A1 ki galti, supplier late? Pichhle saal ke 5 clients mein kaunsa kitni baar?" | Tells which 8D bucket a build should explain first. If 17(5) dominates, the current engine (0/2 [measured]) cannot help | ASM-017; CL-30 | stakeholder interview |
| Q-MF-03 | Desk check: do Gen GST, Clear GST, Suvit, GSTHero or Tally Prime already give an 8D bridge **by bucket with an invoice list**, not just 8A vs 8B totals? Read 3 vendors' current GSTR-9 help pages; then ask a firm "Aapka software 8D ka breakup deta hai?" | If they do, a Table 8 build has no gap to fill | ASM-017, ASM-040; CL-30 | web check, then stakeholder interview |
| Q-MF-04 | "Agar team ka 40% checking time bach jaaye, kahan lagaoge? Naye clients, audit ki quality, ya kam overtime? Manager ka time bachega ya sirf article ka?" | Saved article minutes that create more manager review are not capacity (K15) | ASM-018; CL-37 | stakeholder interview |
| Q-MF-05 | "Agar kal 20 naye audit clients aayein, le paoge? Nahi toh kya rokega: manager, articles, partner ka time, ya fees?" | My persona's guess: the ceiling is managers and turnover, not checking hours. If true, the capacity pitch aims at the wrong constraint | ASM-020; CL-37 | stakeholder interview |
| Q-MF-06 | In each interview, ask the minutes for one step twice: once to the partner, once (separately) to the staff member who did it. Log both. | Partners do not know how long articles take. If the two numbers differ by 2x, partner-only interviews give fiction | ASM-019; CL-37 | stakeholder interview (method) |
| Q-MF-07 | "Client ka GST kaam kaun karta hai, manager kab review karta hai, partner kab sign karta hai? Software mein har client ke saath 'kisne kiya, kisne review kiya' dikhna chahiye?" | A mid firm buys a team tool. Today there is no second user, no assignment, no reviewer (K1, K2) | ASM-021; CL-12 | stakeholder interview |
| Q-MF-08 | Spike: in production, as a CA would, upload 2B for two demo clients for the same month through the UI. Does the second run complete? Time it. | If not, no firm can use the app without the owner (CL-17). Blocks every "monthly use" count | ASM-022; CL-17, CL-31, CL-38 | spike (owner, 30 min) |
| Q-MF-09 | Spike: log in to production as the demo account, run one investigation end to end, export the PDF, and do it on a phone hotspot (as in a CA office with poor internet). | A demo that fails in front of a partner ends the conversation | ASM-023; CL-38 | owner |
| Q-MF-10 | Show the actual Health Check PDF and ask: "Ye aap client ko bhejoge? Apne letterhead pe? Kya hatana padega, kya jodna padega pehle?" | The PDF has no scope line, no reviewer, AcctQAI named in the body and file name (K3). A partner may see it as liability | ASM-024; CL-13 | stakeholder interview |
| Q-MF-11 | "Ye output aapki working-paper file mein as-is jaayega, ya dobara banana padega? Excel chahiye ya PDF?" | Today there is only a PDF (K4). If the firm re-types it, no time is saved | ASM-025; CL-08, CL-13 | stakeholder interview |
| Q-MF-12 | "Audit clients ka poora Tally data (bank, payments samet) aapke paas aata hai? GST-only clients ka?" Count by type. | Duplicate payments need payment data; for audit clients it is an audit finding, not a GST one | ASM-026; CL-11 | stakeholder interview |
| Q-MF-13 | "Kitne clients ka Tally data office mein hai ya remote access hai, kitne sirf purchase register ya summary bhejte hain?" | 2B vs books needs the ledger every month | ASM-027; CL-08 | stakeholder interview |
| Q-MF-14 | "Is tool ko kab chalaoge: har mahine 14 ke baad, sirf saal ke end mein, audit ke time? Har client ke liye ya sirf bade clients ke liye?" | A mid firm's pain may be annual and audit-time, so "monthly users" (verdict) may never move | ASM-028; CL-32, CL-40 | stakeholder interview |
| Q-MF-15 | "Naya software kharidne ka faisla kaun karta hai: ek partner, sab partners, ya office manager? Kitna time lagta hai? Kis budget se: IT, ya client billing mein jodte ho?" | Payment by 28 Feb needs a decision path shorter than 10 weeks [computed F4] | ASM-029; CL-40 | stakeholder interview |
| Q-MF-16 | Owner, weekly: hours spent building vs. hours in CA conversations, side by side, every Sunday on the scoreboard. Any week with build > conversations gets a written reason. | The three build options (CL-29, 30, 31) pull hours from interviews | ASM-053; CL-30, CL-31 | owner |
| Q-MF-17 | In the next mid-firm interview, open with "Mahine aur saal mein sabse zyada ghante kahan jaate hain?" and do not mention GSTR-1. Note whether GSTR-1 upload mismatch comes up at all. | CA1's pain came from a trading-client practice. A manufacturing audit firm may never name it | ASM-055; CL-23, CL-33 | stakeholder interview |
| Q-MF-18 | Owner: how many replies has the GSTR-9 hook produced since November? After 31 Dec, what is the next dated hook for a mid firm (tax audit is Sep-Oct; Rule 37 180-day reversals; Q4 advance tax)? | The GSTR-9 hook dies in 15 days [computed F5] | ASM-062; CL-30 | owner |
| Q-MF-19 | Owner writes in the verdict file which counts decide the row on 28 Feb, and whether "monthly use" can be "used in the season it is for" for an annual tool. Dated note, as verdict rule 5 requires. | A mid firm may be a real user and still score 0 on "monthly" | ASM-064; CL-32 | owner |
| Q-MF-20 | Owner confirms: can a second person join an existing firm account today, by any route (UI, admin, script)? If not, what is the cheapest route for a 3-person pilot? | K1 found no invite path. A 25-person firm cannot standardise on a one-login tool | ASM-021; CL-12, CL-38 | owner |
| Q-MF-21 | "Is report ko aap kis category mein rakhoge: advisory letter, management letter, ya certificate? UDIN lagega?" | If a partner reads it as attest-like (K10), they will not send it, or will send it only after heavy editing | ASM-024; CL-02, CL-13 | stakeholder interview |
| Q-MF-22 | "Agar report mein likha ho 'ITC checked' aur 17(5) wala blocked credit chhoot gaya, aur baad mein notice aaye: zimmedari kiski? Report mein kya likha ho toh aap safe feel karoge?" | 17(5) 0 of 2 [measured]; the PDF has no scope statement (K3) | ASM-024, ASM-032; CL-13 | stakeholder interview |
| Q-MF-23 | "Supplier ne file nahi kiya: supplier ko aap follow up karte ho, ya client ka purchase department? Draft message kisko chahiye?" | Vendor follow-ups may be a client-side feature, not a firm-side one | ASM-038 (notices area), ASM-024; CL-13 | stakeholder interview |
| Q-MF-24 | Show a one-page data note (where data sits, who at AcctQAI can see it, deletion date, what leaves India: masked text to LLM providers abroad). Ask: "Ye padh ke client ka ledger daaloge? Client se permission loge? Engagement letter mein kuch badalna padega?" | Mid firms have an IT person or a partner who reads this. Plan step 2 depends on the answer | ASM-042, ASM-043, ASM-044; CL-26 | stakeholder interview |
| Q-MF-25 | "Naye article ko 2B reconciliation sikhane mein kitna time lagta hai? Har article apna Excel banata hai ya firm ka ek format hai?" | If onboarding staff and one firm-wide method are the real pain, the pitch is "one method for the whole team", not "hours" | ASM-018, ASM-021; CL-37 | stakeholder interview |
| Q-MF-26 | "Ye tool kis cheez ki jagah lega? Kaunsa Excel, kaunsa software, kaunsa kaam band hoga?" Ask them to name one thing they would stop paying for or stop doing. | CA1's "why another subscription" (CL-23). A mid firm pays for what replaces something | ASM-047, ASM-048 (techfirm); CL-40 | stakeholder interview |
| Q-MF-27 | "Abhi GST aur audit software pe saal ka kitna jaata hai: Tally, return software, audit tool? Ek naya tool kitne mein 'theek' lagega, kitne mein 'mehenga'?" | Anchors: Tally Gold TSS about ₹13,500/yr [verified K12], Gen GST ₹7-15k [verified, unofficial K13], playbook ₹25-40k [claim] | ASM-047, ASM-048; CL-40 | stakeholder interview |
| Q-MF-28 | "Tax audit mein Clause 44 (GST registered vs unregistered expenses) aur ITC reconciliation kaise karte ho? Kitna time?" | Playbook says ask about audit-time pain in every message (register C-12). For my persona this may beat GSTR-1 | ASM-055; CL-37 | stakeholder interview |
| Q-MF-29 | "Clients ke software ka audit trail (Rule 11(g)) check karna kitna kaam hai? Is tool ka apna audit trail (kisne chalaya, kisne approve kiya) aapke liye zaroori hai?" | K11: the firm reports on audit trails, and will ask about the tool's own (K2) | ASM-021, ASM-025; CL-02 | stakeholder interview |
| Q-MF-30 | Spike: when the first real manufacturer's month is run, count (a) lines that failed to load, (b) findings, (c) findings the manager accepted, (d) minutes the manager spent reviewing. | Demo ledgers are 326-4,987 rows over 7 months [claim README]; real volume and voucher types (RCM, imports, GRN) untested | ASM-025, ASM-030; CL-08, CL-38 | spike (with a firm) |
| Q-MF-31 | On 3 real client months: of the "in 2B, not in books" bills, how many were booked next month (timing), how many were not the client's, how many were missing expenses? | Decides whether "reject in IMS" advice is safe or risky for manufacturers with GRN lag | ASM-031 (notices), ASM-025; CL-10 | spike (with a firm) |
| Q-MF-32 | "Kya aap pichhle saal (FY 2024-25) ka filed GSTR-9 data dekar tool test karoge, jahan answer pehle se pata hai?" | The safest real-file test for a careful firm: no live decision, known answer | ASM-017, ASM-042; CL-26 | stakeholder interview |
| Q-MF-33 | Owner decides: should the PDF have a review gate (manager approves each finding), a scope paragraph (what was not checked), the reviewer's name, and no "AcctQAI" in the body or file name? Write the decision before the next partner sees it. Do not build; decide, and ask Q-MF-10 first. | K2, K3 | ASM-024; CL-02, CL-13 | owner |
| Q-MF-34 | "Is product ke baare mein aapka IT wala ya partner kya poochega? List bata dijiye." Collect the list verbatim. | Gives the real security checklist instead of a guessed one | ASM-042, ASM-043 (techfirm); CL-26 | stakeholder interview |

**Coverage check.** ASM-017 (Q-MF-01, 02, 03, 32), 018 (Q-MF-04, 25), 019 (Q-MF-01, 06), 020 (Q-MF-05), 021 (Q-MF-07, 20, 25, 29), 022 (Q-MF-08), 023 (Q-MF-09), 024 (Q-MF-10, 21, 22, 23, 33), 025 (Q-MF-11, 29, 30, 31), 026 (Q-MF-12), 027 (Q-MF-13), 028 (Q-MF-14), 029 (Q-MF-15), 053 (Q-MF-16), 055 (Q-MF-17, 28), 062 (Q-MF-18), 064 (Q-MF-19). All 17 assumptions in my area have at least one question [computed: 17 of 17].

---

## 4. The partner's view in the room (simulated)

These are hypotheses for the synthesis, each tied to a question above.

1. **What they would replace.** Not Tally, not the return software. At most the team's home-made 2B/Table 8 Excel templates, and only if the output is a firm-standard Excel working paper (Q-MF-11, Q-MF-26). "Replace" for a mid firm means "one method instead of twelve articles' private spreadsheets."
2. **What would make the partners standardise.** Several users in one firm account, clients assigned to staff, a manager review step with names and dates, Excel export, and data deleted or kept local after the job (K1, K2, K4; Q-MF-07, Q-MF-20, Q-MF-29). None of these is a GST feature. All are prerequisites.
3. **The Health Check PDF: send or liability?** As built: liability. A branded letter with a big rupee number, no scope line, no reviewer, AcctQAI named in the body, and 17(5) unchecked would not leave my office. With a review gate, a scope paragraph, the manager's name and the vendor name removed from the body, maybe, as an advisory letter to selected clients (Q-MF-10, Q-MF-21, Q-MF-22, Q-MF-33). The register's C-10 (COMPLETE-IDEA's "charge clients for a health check") is the only theory under which a mid firm values it. That theory is untested.
4. **IT and security.** A mid firm will ask, in writing: where is data stored, who at the vendor can see it, when is it deleted, does anything leave India, is there an agreement we can sign, what happens if the founder stops (Q-MF-24, Q-MF-34). The honest answer today includes "masked text goes to LLM providers abroad" (register C-18) and "kept 90 days" (register C-17). The local-only GSTR-1 checker passes these questions; the hosted app does not yet.
5. **Procurement.** Partners' meeting, not one person; payment on an invoice, not a card; annual, per firm (Q-MF-15). Payment by 28 Feb 2027 is possible only if one partner is using it on a real file by mid-January [estimate].
6. **Season fit.** The persona's pain calendar: GSTR-9/9C in Oct-Dec, tax audit Sep-Oct, statutory audit Apr-Sep for March year-ends [estimate]. A monthly GST tool is a side activity for a firm like this. The verdict's "monthly use" count may undercount a real mid-firm user (Q-MF-14, Q-MF-19).

---

## 5. Challenges to other areas

- **smallgst (ASM-001, ASM-055):** the GSTR-1 upload pain came from trading clients with hundreds of HSN lines. A manufacturing audit firm's GSTR-1 is often prepared by the client's own accounts team or ERP [estimate]. Q-MF-17 tests whether the lead pitch exists for a mid firm at all.
- **notices (ASM-032, ASM-038):** the 17(5) gap matters more for a mid firm than the subject suggests, because 17(5) is a common 8D bucket (K5) and the PDF does not say it was not checked (K3).
- **techfirm (ASM-042, ASM-043, ASM-044, ASM-047):** a mid firm will put these questions in writing, through an IT person. Expect the data note (Q-MF-24) to be the gate for plan step 2, not the demo.
- **Owner decisions not reopened.** Nothing here contradicts the decided items. One tension to flag: "never store client files without explicit consent" vs. 90-day retention (register C-17). For a mid firm the 90-day retention also makes the annual Table 8 use case impossible without re-upload (K7), so the retention rule and the GSTR-9 build option pull in opposite directions.
