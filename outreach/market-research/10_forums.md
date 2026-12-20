# 10 — Practitioner forums: what Indian CA firms say they want solved

Team: Practitioner forums (CAclubindia forum, experts and articles; Taxguru articles and comments; CA association representations reported on Taxguru, CAclubindia news, Taxscan and Jurishour; one TaxTMI attempt).
Date of research: 2026-12-16. Scope: the work of practising CA firms and GST practitioners. No product is reviewed here.

---

## 1. Method

**Queries run:** 34 attempted, of which 30 returned results and 4 were blocked because the shared web-search budget ran out (see "What failed"). The queries were in English and Hinglish. Topics covered: GSTR-9 Table 8, IMS, DRC-01C, ASMT-10, GSTR-1 Table 12 HSN, DRC-01 replies, Section 73 notice waves, fees and undercutting, article assistant shortage, GSTR-3B hard-locking, portal glitches and deadline extensions, "GST notice reply kaise kare", Taxguru professional-difficulty articles, the 22 Sep 2025 rate change, GSTR-1 JSON or offline-tool errors, TaxTMI DRC-01A threads, CAclubindia experts Table 8 notices, practitioner rants, ICAI GST committee representations, the KSCAA April 2026 representation, late client data, articleship stipends, DRC-01B, the Aug 2026 notice wave, viral CA posts, "GSTR 9 bharne mein dikkat", purchase register vs 2B in Excel and Tally, and reconciliation software pricing.

**Sources read in full (WebFetch): 34.** That is 17 CAclubindia pages (forum threads, expert Q&A, articles, news), 10 Taxguru pages (articles, comments, one representation PDF read through `pdftotext`), plus Business Today, Jurishour, Taxscan (2) and Goodreturns. Further sources appear only as search-result snippets and are tagged **[snippet]**.

**What failed or was blocked:**
- The TaxTMI forum (`taxtmi.com/forum/issue?id=120881`) returned HTTP 403. TaxTMI evidence is therefore snippet-level only.
- Moneylife ("GST taxpayers flooded with notices") returned HTTP 403.
- The first fetch of the BCAS 30 Nov 2026 representation came back as raw PDF. I extracted it locally with `pdftotext` and read it.
- Taxscan's portal-glitch article is paywalled after the first paragraphs.
- After about 30 searches the shared search budget was used up. Four planned queries (IMS deemed acceptance, cancelled-supplier ITC demands, 2026 association letters, notice-reply time) did not run.
- Hindi and Hinglish queries returned only English pages. I found no Hindi-language practitioner thread.
- I found no article quoting CA WhatsApp or Telegram group screenshots.

**Speaker tags used:** practising CA / CA association / tax consultant / CA firm staff or article / business owner / software vendor or tool builder / journalist / regulator.

**Important caveat about this channel (read before the pain list):** in 2026 the CAclubindia forum is crowded with "research" posts from founders and students. A practising CA rarely answers them. Most replies come from three accounts:
- a finance/compliance consultant;
- "Tax Garden", a tax consultant whose replies link to its own managed GST service;
- "Rushabh, Automation Expert", who posted near-identical promotional replies on 13–14 Nov 2026 across at least 9 of the threads I read.

So forum replies are thin evidence of what practising CAs feel. The strongest practising-CA voices came from signed **Taxguru articles by CAs in practice** and from **formal representations by CA associations** (BCAS, KSCAA, NIRC of ICAI, MPTLBA, Malad Chamber).

---

## 2. Pain list (ranked by number of distinct sources, then by severity)

### P1. Purchase-side ITC matching: books vs GSTR-2B, now run through IMS
**Who:** every GST practice filing for clients with many suppliers. Quarterly (QRMP) filers and clients with more than 500 invoices are hit hardest.
**When:** monthly. The pressure falls between the supplier GSTR-1 cut-off (11th/13th) and the 3B due date (20th). Corrections arrive 1–2 months late.
**Distinct sources: 9** (2 forum threads with practitioner replies, 1 expert Q&A, 1 articled-student thread, 1 CA article, 3 association representations, 1 survey thread by a tool builder).

| Source | Date | Speaker | Verbatim |
|---|---|---|---|
| [CAclubindia forum 615597](https://www.caclubindia.com/forum/what-s-the-one-thing-about-gstr-2b-ims-reconciliation-that-drives-you-crazy--615597.asp) | 3–7 Jul 2026 | OP (role not shown); Tax Consultant reply | OP: "invoice-number mismatches (SALES/25-26/1 in books vs SALES25261 on the portal)" and the "6-day IMS window" are "brutal". Tax consultant: once accepted, you "cannot edit it manually in GSTR-3B anymore"; supplier corrections cause "a 1-2 month lag" |
| [CAclubindia forum 615624](https://www.caclubindia.com/forum/research-how-do-ca-firms-handle-gstr-2b-reconciliation-amp-ims-not-selling-anything--615624.asp) | 14 Jul 2026 | Tax consultant (links to own managed service) | "Manual matching takes 3-5 hours for a medium business." / "Follow up with supplier before the 20th or lose the ITC for the month." / "Clients with high supplier counts (50+ vendors) need a reconciliation template or a tool" |
| [CAclubindia experts 2950409](https://www.caclubindia.com/experts/issue-in-ims-invoice-management-system--2950409.asp) | 18 Jun 2025; reply 12 Aug 2025 | Querist; expert reply | IMS has no vendor GSTR-1 filing-date column. Expert: "This is not a portal glitch but how GSTN system generates 2B based on cut-off dates." |
| [CAclubindia forum 612741](https://www.caclubindia.com/forum/free-gstr-2b-books-invoice-wise-reconciliation-utility-612741.asp) | 18 May 2025 | CA Final student in articleship | "I got a lot of work related to reconciliation of GSTR2B and purchase register in my firm." / "I finally came up with a utility after 4 months of work." |
| [CAclubindia article 52790](https://www.caclubindia.com/articles/negative-impact-of-gst-portals-new-invoice-management-system-on-quarterly-return-filers-52790.asp) | 26 Nov 2024 | Practising CA (partner, 12+ yrs) | "The non-generation of GSTR-2B for the first two months of a quarter has created hurdles for taxpayers." / "The absence of automated tools makes manual reconciliation time-consuming and error-prone." |
| [Taxguru: KSCAA IMS representation](https://taxguru.in/goods-and-service-tax/representation-issues-faced-gst-payers-respect-ims.html) | 28 Jun 2025 (pub. 29 Jul 2025) | CA association (KSCAA) | Issue headings: "No Government Utility for Bulk Actions — Over-Reliance on Third-Party Software"; "Lack of Legal Backing and Clarity on Consequences of Actions in IMS"; "Mismatch in Treatment When Both Invoice and Credit Note Are Rejected" |
| [CAclubindia news 24378](https://www.caclubindia.com/news/tax-professionals-urge-govt-to-enhance-gst-ims-for-better-compliance-24378.asp) | 14 Jan 2025 | Tax professionals' body (MPTLBA president quoted) | "The current IMS, however, restricts taxpayers to just three options: accept, reject, or pending." / "This creates a dependency on suppliers for invoice corrections" |
| [BCAS representation PDF via Taxguru](https://taxguru.in/wp-content/uploads/2026/12/bcas-seeks-relief-from-gstr-3b-hard-locking-and-gst-return-rectification-limits.pdf) | 30 Nov 2026 | CA association (BCAS, 11,500+ members) | On draft Rule 61(1B), "ITC must equal GSTR-2B": "Eligible ITC missing from GSTR-2B due to portal or supplier-side errors has no remedy within the return". On deemed acceptance: "The pending window (next-to-next month, capped at the end of the month of the due date) is hard to compute." |
| [CAclubindia forum 614669](https://www.caclubindia.com/forum/quick-survey-gstr-2b-reconciliation-pain-points-for-cas-accountants-2-mins--614669.asp) | 30 Dec 2025 | Tool builder (OP), not a practitioner | Claims Excel matching "takes 5-20 hours monthly due to invoice number variations, 1-3 day date shifts, and tax rounding." No practitioner confirmed this. |

**Cost:**
- **Time:** "3-5 hours for a medium business" [source: tax consultant, 615624. It is unclear whether that is per client per month]. "5-20 hours monthly" [source: unverified claim by a tool builder].
  - Illustration only: a practice with 30 such clients at 3–5 h each would spend 90–150 h a month [computed: 30 × 3 = 90, 30 × 5 = 150; the 30-client count is an assumed example, not sourced].
- **Money/risk:** ITC lost for the month if the supplier misses the 20th [source: 615624]. Interest on rejected credit notes: BCAS's illustration says "Rs. 18,000 tax carries about Rs. 275 interest for one month at 18%" [source: BCAS PDF]. Arithmetic check: 18,000 × 18% × 31/365 = ₹275 [computed].
- **What they use today:** Excel or VLOOKUP, free Excel utilities built by articled students, paid third-party software (KSCAA: "Over-Reliance on Third-Party Software").

### P2. Notices: the volume, the 7-day windows, and gathering evidence for the reply
**Who:** all practices. Small clients are hit when the supplier defaulted, and below-₹2 cr clients are hit even though GSTR-9 is optional for them.
**When:** episodic, but in waves. An August 2026 wave covered multiple financial years. DRC-01B and DRC-01C arrive monthly and give 7 days.
**Distinct sources: 8** (5 read in full + 3 snippet).

| Source | Date | Speaker | Verbatim |
|---|---|---|---|
| [Taxguru: GST notices on the rise](https://taxguru.in/goods-and-service-tax/gst-notices-rise-key-issues-itc-turnover-rcm-bills.html) | 1 Sep 2026 | Practising CA (Delhi) | "During August 2026, the GST Department issued notices covering multiple financial years." The chain the department compares: "GSTR-1 -> GSTR-3B -> GSTR-2B -> GSTR-9 -> E-Invoice Data -> E-Way Bill Data." |
| Same page, reader comment | 4 Sep 2026 | Reader (role not stated) | "Timely article given the surge in ASMT-10 notices." / "Filing DRC-03 with the liability plus 18% interest is the fastest resolution path." |
| [Taxguru: GSTR-9 unresolved crisis](https://taxguru.in/goods-and-service-tax/gstr-9-annual-return-unresolved-crisis-gst-reconciliation-itc-matching.html) | 20 May 2026 | Senior tax practitioner (Mysuru) | "This is simply comparing two columns of the same portal and treating any mismatch as evasion." / "The buyer has zero control over this. The buyer has done nothing wrong." / The notices are "unjust demand notices" that add "immense professional burden". |
| [Taxguru: KSCAA top-10 enforcement issues](https://taxguru.in/goods-and-service-tax/representation-top-10-issues-gst-enforcement-actions.html) | 15 Apr 2026 | CA association (KSCAA) | "ITC Denial Linked to Retrospective Supplier Cancellation or 'Bogus Supplier' Allegations" / "Summons Issued with Audit-Style Document Requisitions" / "Rule 86A ITC Blocking After Issuance of Show Cause Notice" / "Absence of Formal Closure Reports After Section 67 Proceedings" |
| [Taxscan: ICAI suggests fixes](https://www.taxscan.in/top-stories/from-registration-to-refunds-icai-suggests-fixes-for-practical-issues-in-gst-1431558) | undated (visible part paywalled) | Regulator-side professional body (ICAI) | "Minimum 7 working days to be given." / "Introduce Case Lifecycle Module with single ID, version-controlled document repository, chronological history." / "Add Save Draft option for replies/appeals." |
| [Business Today](https://www.businesstoday.in/personal-finance/tax/story/nobody-talks-about-gstr-9-till-a-notice-hits-ca-flags-risks-for-overlooking-gstr-9-filing-508110-2025-12-24) | 24 Dec 2025 | Practising CA (quoted by journalist) | "The GST Annual Return is something nobody talks about—until a notice arrives." Clients ask: "Why did I get a mismatch notice when I already filed everything?" |
| [Taxguru DRC-01C article](https://taxguru.in/goods-and-service-tax/respond-drc-01c-notice-itc-mismatch-gstr-2b-vs-gstr-3b.html) [snippet] | undated | Article author | Any 3B vs 2B difference "may lead to unnecessary burden/liability on the registered person"; without a Part B reply, the taxpayer cannot "file their subsequent period GSTR-1/IFF". |
| [CAclubindia news: Section 74A misuse](https://www.caclubindia.com/news/tax-professionals-raise-alarm-over-misuse-of-gst-section-74-a-notices-24973.asp) [snippet] | Jun 2025 | Trade body (GCCI) at a GST conclave | "the majority of GST scrutiny notices are currently issued under Section 74(A), even without fraudulent intent" |
| TaxTMI forum threads 120881, 120675 and others [snippet; pages returned 403] | Dec 2025 – Jun 2026 | Forum responders | The recipient "should not be penalised for the mistake committed by the supplier" |

**Cost:**
- **Time:** not quantified by any practitioner. The work is building a reconciliation across six or more data sets per year, per notice (the chain quoted above).
- **Money:** the tax plus 18% interest via DRC-03 is called the "fastest resolution path" [source: Taxguru comment]. The 7-day DRC-01B/01C windows, and the block on the next GSTR-1, are the client-risk lever.
- **Stress:** the S Prasad article and the KSCAA headings show the anger is aimed at the *system*: ITC is denied for supplier default, and notices go to non-filers below ₹2 cr.

### P3. GSTR-9 / 9C: Table 8 (8A vs 8C/8D), Table 6A1/13, formats that change every year, the December crunch
**Who:** GST practices. Most acute for clients with many suppliers, quarterly filers, and anyone with cross-year ITC.
**When:** seasonal, October to 31 December. **Live right now:** the FY 2025-26 GSTR-9/9C is due 31 Dec 2026 (per a CAclubindia forum reply of Jul 2026).
**Distinct sources: 7.**

| Source | Date | Speaker | Verbatim |
|---|---|---|---|
| [Taxguru: GSTR-9 unresolved crisis](https://taxguru.in/goods-and-service-tax/gstr-9-annual-return-unresolved-crisis-gst-reconciliation-itc-matching.html) | 20 May 2026 | Senior tax practitioner | "This is a full-scale accounts audit — not a return filing." / "It involves the same level of work as an income tax audit." / "The compliance cost and professional time involved has multiplied several times over." |
| [Taxguru: GSTR-9/9C after 8 years](https://taxguru.in/goods-and-service-tax/gst-annual-return-gstr-9-9c-8-years-long-go.html) | 24 Oct 2025 | Practising CA (Mumbai) | The forms "continue to suffer from technical complexities, structural limitations, and interpretational ambiguities". Filers must "rely heavily on manual cross-checking, increasing the risk of errors". The Table 8 mismatch is "triggering compliance notices". |
| Same page, reader comment | 11 Aug 2026 | Reader (role not stated) | "Many filers leave Table 8C blank, which creates an apparent excess ITC claim even when the actual credit was legitimate" |
| [CAclubindia forum 616174](https://www.caclubindia.com/forum/gstr-9-table-8a-issue-616174.asp) | 20 Oct – 8 Nov 2026 | Practising CA (OP) and a second filer | The portal's Table 8A for quarterly filers "excludes amount pertaining to last quater i.e Jan 2026 to Mar 2026." Then: "The difference will be a negative figure since 8A will be less than sum of 8B and 8C." Second filer: "i have the same issue Sir". Fixed: "The problem is solved today i.e., 8 November 2026." |
| [Goodreturns: BCAS seeks extension](https://www.goodreturns.in/personal-finance/gst-annual-return-deadline-bcas-seeks-3-month-extension-for-gstr-9-gstr-9c-filing-for-taxpayers-1476494.html) | 15 Dec 2025 | CA association (BCAS) | "The revision in GSTR-9 and GSTR-9C annual return formats has significantly increased the compliance time sharply." / "many chartered accountants, consultants and taxpayers are already struggling with practical and technical issues." |
| [CAclubindia news 25985](https://www.caclubindia.com/news/gstr-9-gstr-9c-deadline-extension-sought-as-compliance-complexities-rise-25985.asp) | 27 Dec 2025 | 4 professional bodies (BCAS, MPTLBA, CTPA Indore, Malad Chamber) | The revisions "altered reporting tables, instructions and reconciliation methodology." There are "significant compliance difficulties". |
| [Business Today](https://www.businesstoday.in/personal-finance/tax/story/nobody-talks-about-gstr-9-till-a-notice-hits-ca-flags-risks-for-overlooking-gstr-9-filing-508110-2025-12-24) | 24 Dec 2025 | Practising CA | GST compliance is "less about forms and more about discipline." |

**Cost:**
- **Time:** "same level of work as an income tax audit" [source]. No hour count from a practitioner.
- **Risk:** each Table 8 gap becomes a later notice (links to P2).
- **Pattern:** a deadline-extension demand every December from several bodies at once (4 bodies in Dec 2025).

### P4. GSTR-1 preparation and upload errors; the Table 12 HSN changes
**Who:** practices that prepare GSTR-1 from client data exported from Tally or Excel.
**When:** monthly (11th/13th). The pain stepped up after the Table 12 Phase-III changes (B2B/B2C split, HSN dropdown) in 2025.
**Distinct sources: 5** (3 forum threads, 1 CAclubindia news item, 1 Taxguru guidance piece).

| Source | Date | Speaker | Verbatim / fact |
|---|---|---|---|
| [CAclubindia forum 615940](https://www.caclubindia.com/forum/which-gstr-1-upload-error-do-you-hit-most-often--615940.asp) | 19–21 Aug 2026 | OP is a GST tools developer; replies from a tax consultant and others | The most-named errors are RET191150 (wrong tax head / place of supply) and RET191205 (tax does not reconcile / rounding). No one gave hours. |
| [CAclubindia forum 612861](https://www.caclubindia.com/forum/issue-with-gstr-1-excel-file-validation-in-gst-offline-tool-8211-continuous-buffering-612861.asp) | 4 Jun 2025 | Filer (role not shown) | The offline tool hangs on "Validate". The problem has lasted 4–5 months, and validation sometimes works only after 2–3 days (reported by the poster; summarised, not a verbatim quote). |
| [CAclubindia forum 616129](https://www.caclubindia.com/forum/gst-file-not-created-616129.asp) | 6 Oct 2026 | Filer (role not shown); CPA/ACCA reply | Reply: "I would first distinguish a file-generation error in the offline tool from an upload error on the GST portal." |
| [CAclubindia news 24943 / 25084](https://www.caclubindia.com/news/gstn-clarifies-table-12a-issue-in-gstr-1-for-b2c-transactions-25084.asp) [snippet] | Jun 2025 | News (GSTN clarification) | B2C-only filers got an error when Table 12A was left blank. GSTN later said only the B2B tab is validated. |
| [Taxguru TG Team](https://taxguru.in/?p=1108298) | 2 Dec 2026 | Taxguru editorial | Because 3B liability is now locked, "sales reconciliation should be completed before filing GSTR-1." |

**Cost:** repeated rework on upload days, with no time figures. Risk: after hard-locking, an error in GSTR-1 carries straight into 3B liability (P5).

### P5. GSTR-3B hard-locking and rigid rectification limits, plus the draft rules for April 2027
**Who:** all practices. The impact is forward-looking: BCAS's 30 Nov 2026 letter comments on draft rules that would take effect around April 2027.
**When:** a structural change (from the July 2025 tax period for outward liability). The deadline-driven part is the s.37(3) cut-off of 30 November after the financial year.
**Distinct sources: 3** (BCAS PDF read in full; Taxguru TG Team; law-firm commentary [snippet]).

| Source | Date | Speaker | Verbatim |
|---|---|---|---|
| [BCAS representation PDF](https://taxguru.in/wp-content/uploads/2026/12/bcas-seeks-relief-from-gstr-3b-hard-locking-and-gst-return-rectification-limits.pdf) | 30 Nov 2026 | CA association (BCAS) | "Over-reported liability found later has no route for adjustment". "Taxpayers often discover errors only when the department scrutinises their records." "By then, the statutory or rule-based timelines for amendment have usually expired." On the DRC-03 rule: "Seven days is short where payment follows audit, scrutiny or investigation." On draft Rule 86A: "No time limits for objection or hearing have been reported." |
| Same PDF, worked example | 30 Nov 2026 | BCAS | A supplier reported a ₹10 lakh B2B invoice against the wrong GSTIN and paid ₹1.8 lakh tax. The buyer cannot claim the ITC and the time limit has expired, so "A cannot correct it." |
| [Lakshmikumaran & Sridharan commentary](https://www.lkslaw.com/insights/articles/hard-locking-gstr-3b-a-new-compliance-milestone-and-its-pitfalls) [snippet] | 2025 | Law firm | It questions whether GSTN advisories are "evolving into a legislative instrument". |

**Cost:** money is locked in when an over-reported liability cannot be adjusted. The ₹1.8 lakh example shows tax paid with ITC still denied [source: BCAS].

### P6. Getting complete client data on time
**Who:** every practice, especially those whose clients send papers over WhatsApp.
**When:** monthly, before the 11th and 20th. Taxguru suggests a cut-off of the 7th.
**Distinct sources: 3**, and all are weak. There are a few practitioner voices, and the threads are dominated by builders.

| Source | Date | Speaker | Verbatim |
|---|---|---|---|
| [CAclubindia forum 615026](https://www.caclubindia.com/forum/how-do-you-collect-documents-invoices-from-clients-every-month--615026.asp) | 26 Mar 2026 | Finance/compliance consultant | "Most CA firms start with WhatsApp + Email, but it's inefficient" / "Document collection alone can take 30–40% of total effort" / "Success depends less on tools and more on strict process + client discipline" |
| [Taxguru TG Team](https://taxguru.in/?p=1108298) | 2 Dec 2026 | Taxguru editorial | "the biggest challenge is often the volume of work rather than understanding GST rules." / "The real challenge is the difference between a client's accounting records and the data reported on the GST portal." |
| [CAclubindia forum 615430](https://www.caclubindia.com/forum/how-do-you-handle-purchase-invoice-data-entry-for-clients-8212-still-manual--615430.asp) | Nov 2026 | Automation vendor (promotional) | "the main friction is often not typing alone, but poor scans, inconsistent vendor formats," |
| [Tally: hidden cost of manual work](https://tallysolutions.com/smart-moves/expert-insights/the-hidden-cost-of-manual-work-in-gst-compliance-for-ca-practices/) [vendor claim] | 2026 | Software vendor | Lists repeated data collection and last-minute corrections. Not counted as pain evidence. |

**Cost:** "30–40% of total effort" [source: one consultant's claim, unverified]. Treat as a hypothesis.

### P7. Low fees, clients bargaining, undercutting
**Who:** small and proprietor practices. There are over 1 lakh CA firms, of which 72,696 are proprietorships [source: Taxguru article citing a Finance Story interview, Oct 2025 data].
**When:** constant, sharpest in the ITR and audit seasons.
**Distinct sources: 4.**

| Source | Date | Speaker | Verbatim |
|---|---|---|---|
| [CAclubindia viral article](https://www.caclubindia.com/articles/client-worth-rs-18-crore-bargains-over-rs-10000-itr-filing-fee-cas-reaction-goes-viral-55914.asp) | 11 Jul 2026 | Practising CA (on X) | "First in my bloodline to witness a client worth 18 crores negotiate for ITR filing fees of Rs 10,000." Another professional: "Saar, my client negotiated for PPF on his 911 like its a swift dzire" |
| [Taxguru: CA firms' peanut earnings trap](https://taxguru.in/corporate-law/ca-firms-peanut-earnings-trap-growth-roadmap.html) | 25 Aug 2026 | Practising CA (Meerut) | The practitioner may "receive a fee that bears little relationship to the responsibility assumed." / "Small practices commonly depend upon predictable assignments." Technology "require[s] sustained investment". |
| Same CAclubindia article [snippet from search summary] | 11 Jul 2026 | Journalist | The ICAI fee scale is recommendatory and "undercutting is rampant" (search-tool summary, not verified verbatim). |
| [Studycafe / Taxscan: ICAI on low tender quotes](https://www.taxscan.in/top-stories/extremely-low-tender-quotes-by-chartered-accountants-or-ca-firms-to-attract-disciplinary-action-icai-1448494) [snippet] | Jul 2026 | Regulator (ICAI) | Firms quoting fees "not commensurate with the nature, size, value, volume, and manpower requirements" may face disciplinary action. |

**Cost:** this caps what a practice can spend on tools per client (see the WTP section).

### P8. Portal outages and the deadline crunch
**Who:** all practices. **When:** around every due date, sharpest in December (GSTR-9) and the March/April 3B.
**Distinct sources: 4** (1 read, partly paywalled; 3 snippets).

| Source | Date | Speaker | Verbatim |
|---|---|---|---|
| [Taxscan: portal glitches and WLB](https://www.taxscan.in/top-stories/recurring-mca-it-gst-portal-glitches-affect-ease-of-compliance-as-well-as-wlb-of-professionals-recent-cases-of-downtime-numbered-1434979) | 15 Oct 2025 | Journalist | The MCA, Income Tax and GST portals were inaccessible for "large parts of a filing day". There are "ongoing, widespread difficulties" with MCA21 V3 (quoted from the ICSI). |
| [Free Press Journal](https://www.freepressjournal.in/amp/business/gst-deadline-extended-to-april-21-for-march-gstr-3b-filing-government-issues-notification-after-technical-glitches) [snippet] | 2026 | Journalist | The March 2026 GSTR-3B deadline was extended to 21 April after technical glitches, and the notification came late. |
| [Outlook Money / Latestly](https://www.outlookmoney.com/tax/taxpayers-urge-extension-of-gstr-9-filing-deadline-citing-glitches-in-mca-portal) [snippet] | Dec 2025 | Journalist | "Repeated portal crashes, login failures, and timeouts have made routine annual filings increasingly difficult." |
| [Taxguru: Ganesha, stressful CA life](https://taxguru.in/chartered-accountant/ganesha-stressful-catax-consultants.html) | 25 Sep 2018 (old) | Practising CA (Aurangabad) | Consultants act as part-time IT staff because "even replies to the notices also becomes online". Kept as background only (pre-2024). |

### P9. GSTAT appeals backlog, 2026
**Who:** practices with litigation clients. **When:** episodic in 2026. The backlog appeal deadline was 30 June 2026, and the Tribunal's scrutiny relaxation runs to 31 Dec 2026.
**Distinct sources: 3** (Jurishour read in full; ICAI committee notice and KSCAA headline [snippet]).

| Source | Date | Speaker | Verbatim |
|---|---|---|---|
| [Jurishour: NIRC of ICAI representation](https://www.jurishour.in/notification/icai-regional-council-gstat-appeal-deadline/) | 23 Jun 2026 (pub. 30 Jun) | ICAI regional council | "the present system requires voluminous documentation to accompany the appeal at the outset". The delays are "not due to negligence but because the procedural ecosystem is still stabilising". Fee: ₹5,000 for routine applications [source]. |
| [ICAI GST committee: GSTAT portal feedback](https://www.taxscan.in/top-stories/icai-invites-feedback-on-gstat-portal-amid-technical-procedural-issues-1444605) [snippet] | 1 Apr 2026 | Regulator-side (ICAI committee) | Members reported technical issues and difficulty filing appeals. |
| [Taxguru: KSCAA seeks GSTAT deadline extension](https://taxguru.in/chartered-accountant/kscaa-seeks-gstat-appeal-deadline-extension-due-portal-deficiencies.html) [snippet, title only] | 2026 | CA association | The title cites "portal deficiencies". |

### P10. Confusion after the 22 Sep 2025 rate change (old vs new rate on credit notes, stock, HSN in FY 2025-26 GSTR-9)
**Distinct sources: 1 practitioner (snippet) + vendor material.** This is weak.
- A forum and an advocate disagreed on whether a credit note can be issued for a statutory rate cut. The advocate said "reduction of tax does not qualify for issuance of credit note u/s 34" [snippet; source page not opened].
- Tally says the 22 Sep 2025 rate change "can create HSN rate differences" in the FY 2025-26 GSTR-9 [vendor claim].

### P11. Staff and article assistants
**Distinct sources: 0 practitioner complaints found.** There is only context:
- ICAI proposed higher articleship stipends in a June/July 2026 draft, with comments open until 5 Aug 2026 [snippet].
- A general blog says a CA shortage "increases hiring and retention costs" [snippet, iPleaders, undated].
- This is a **gap**, not a finding.

---

## 3. Willingness-to-pay and tool-spend signals

**What practices do today (observed):**
- Excel with VLOOKUP or XLOOKUP.
- Free Excel utilities built by articled students. One took "4 months of work" (612741).
- Free macro tools published on Taxguru.
- WhatsApp plus email plus Google Drive for document intake (615026, 615132).
- Paid third-party GST software. KSCAA's representation complains of "Over-Reliance on Third-Party Software" because the portal has no bulk action. This is the clearest sign that firms already pay for reconciliation tooling, and resent having to.

**Price points seen (none from a practitioner saying "I pay X"):**
- ₹7,000–15,000 per year for multi-client GSTIN plans [snippet; a vendor cost guide].
- One CA-oriented plan at ₹1,499 a month [snippet; Capterra listing].
- One tool at ₹20k a year [snippet; unverified third-party comparison site].
- ICAI-member discounts of about 50–70% on listed GST software [vendor claim, bs.icai.org pages]. ICAI runs a benefits channel where vendors discount heavily to reach members.

**What clients pay the CA (caps the tool budget per client):**
- Small business GST filing at ₹500–1,500 a month [vendor claim; online filing service sites].
- ₹1,000–2,500 a month for fewer than 50 invoices a month [vendor claim].
- ₹2,000–5,000 per client [vendor blog, undated].
- None of these came from a practitioner forum.
- If a tool cost ₹100–200 per client per month, it would be 7–40% of a ₹500–1,500 monthly fee [computed: 100/1,500 = 6.7%, 200/500 = 40%; the ₹100–200 tool price is an illustrative assumption, not sourced].

**Fee pressure:** see P7. CAs report clients bargaining even at high net worth, which suggests they are reluctant to pass tool costs on.

**Where the money pain shows up instead:** interest at 18% on reversals and rejections [source: BCAS; Taxguru comment], and lapsed ITC (P1, P5). In practice firms pay for a tool when it protects client ITC or cuts a notice reply, not to save their own hours. That is an inference from where the complaints concentrate [estimate].

---

## 4. Surprises

1. **The forum channel is saturated with builders, and CAs have noticed.**
   - A consultant opened a thread on 13 Apr 2026: "We are seeing a sudden influx of posts from individuals claiming to be "software developers"". He added: "it makes no sense for dozens of independent developers to spontaneously decide to build the exact same niche tool". His advice: "Do not share your email, phone number, or client data with unverified profiles." ([615111](https://www.caclubindia.com/forum/a-word-of-caution-the-sudden-rise-of-suspicious-quot-client-document-collection-quot-pitches-615111.asp))
   - On a student's research thread, he wrote: "I do not know if this is an advanced scam, I keep seeing same pattern / questions with newly created accounts." ([615624](https://www.caclubindia.com/forum/research-how-do-ca-firms-handle-gstr-2b-reconciliation-amp-ims-not-selling-anything--615624.asp))
   - Implication: the forums signal survey fatigue and distrust, and asking for client data reads as a red flag.
2. **Practising CAs mostly aim their complaints at the law and the portal, not at their own workflow.** The signed voices (BCAS, KSCAA, NIRC, S Prasad, CA Dhumal) want legal relief: a rectification window, no ITC denial for supplier default, closure reports, bulk actions in IMS, a case-lifecycle module for notices. Tooling can help prove and defend, but it cannot fix these.
3. **The calendar right now:**
   - The FY 2025-26 GSTR-9/9C is due 31 Dec 2026.
   - The Table 8A portal glitch for quarterly filers was fixed only on 8 Nov 2026.
   - BCAS's 30 Nov 2026 letter shows a new wave of draft rules expected around April 2027: ITC must equal 2B, PMT-02A/02B caps, PMT-10, a 7-day DRC-03 declaration.
   - Practitioners are reacting to that wave now.
4. **No practising CA in the forum sources gave a trustworthy hour count.**
   - Every time number ("3-5 hours", "5-20 hours", "30–40% of total effort") came from a consultant or a builder.
   - The hard numbers practitioners do cite are ₹ (interest, tax locked in) and days (7-day windows, the 20th cut-off, the 30 Nov rectification bar).
5. **ICAI itself asked for notice-management features:** "Case Lifecycle Module with single ID, version-controlled document repository, chronological history" and "Save Draft option for replies/appeals". These are requests to the portal, not to vendors.

---

## 5. Gaps and limits

- **Who is speaking:** forum participants in 2026 skew toward consultants, managed-service sellers and vendors. Practising CAs are under-represented in threads and over-represented in associations (big-city bodies such as BCAS Mumbai and KSCAA Bengaluru). Tier-2 and tier-3 proprietors are barely heard, apart from the Meerut, Agra and Mysuru article authors.
- **Missing coverage:**
  - No Hindi-language thread was found.
  - No WhatsApp or Telegram screenshot article was found.
  - TaxTMI and Moneylife were blocked (403).
  - 4 planned queries were not run because the search budget ran out (IMS deemed acceptance, cancelled-supplier ITC demands, 2026 association letters on GSTR-1/3B, notice-reply time).
- **Weak spots:** staff and article-assistant pain (P11) and the rate-change confusion (P10) are close to unevidenced.
- **No reliable time or cost measures:** none came from practising CAs. All hour figures are claims by interested parties.
- **Snippet-level evidence:** quotes marked [snippet] were not checked against the full page.
- **Suggested next channels** (other teams): LinkedIn posts by practising CAs, r/CAIndia, CA YouTube comment threads, and direct interviews asking "last notice you replied to: how many hours and where did they go?"
