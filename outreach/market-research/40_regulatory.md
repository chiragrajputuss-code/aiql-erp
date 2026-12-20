# 40 — Representations and notices: what CA bodies formally complain about (2025–2026)

Team: Representations and notices. Research date: 2026-12-16.
Channel: the formal written record of pain. This covers representations to the Finance Ministry, CBIC, GSTN and the GST Council from CA societies, tax-practitioner and bar associations, MSME federations and ICAI. It also covers news and data on notice volumes, annual-return extensions and the start of GSTAT.

This file studies CA firms and their clients. It does not evaluate any product.

---

## 1. Method

**Why this channel.** A representation is a pain list that a group of practising CAs has argued over, agreed on and signed. It is closer to "what hurts enough to write to the Finance Minister" than a forum post. The limit: representations ask the *government* to change rules. They rarely say what a firm would buy. Pains here are filtered toward things only the state can fix.

**Queries run: 26** (3 more were blocked when the shared web-search budget ran out). The topics were:
ICAI GST representations and the practical-issues report, ASMT-10/DRC-01A notice volumes, GSTR-9/9C extension representations (FY 2024-25 and FY 2025-26), GST and GSTAT portal glitches, MP Tax Law Bar / CTPA Indore, IMS representations, Lok Sabha notice counts, GSTAT appeal counts, FISME and MSME notice harassment, GSTR-3B hard-locking, rate-rationalisation transition, the draft CGST rules consultation (April 2027 ITC lock), DRC-01C (x2), the 57th GST Council meeting, "lakh notices" data-analytics drives, Coimbatore Section 74 notices, one Hindi query (जीएसटी नोटिस कर सलाहकार ज्ञापन), Malad Chamber, the "Additional Notices" tab and ex-parte orders, MCTC's GSTR-1 extension request, Karnataka UPI notices, ICAI's GSTAT feedback call, and GSTR-1 Table 12 HSN.

**Sources read in full: 27.** Seven were representation PDFs, extracted with `pdftotext` and read line by line: BCAS x2, APTPCA, MCTC x1, TPAA, plus the Khaitan & Co. 57th Council ERGO used as a secondary summary. The rest were news and practitioner articles fetched as pages. Items marked **[snippet]** come from search-result text only.

**What failed or was blocked**
- Business Standard (ISME/FISME safe-harbour story) returned 403. I used the taxo.online syndication of the same FISME memorandum instead.
- vatupdate.com ("most GST notices due to data mismatches") returned 403.
- The thesecretariat.in grievance-redressal article had a headline only. The studycafe.in Karnataka story gave the wrong page.
- The web-search budget ran out after 26 queries. **Not done as a result:**
  - confirming whether the GSTR-9 deadline was extended for FY 2024-25 or FY 2025-26;
  - the national chambers (FICCI/CII/PHDCCI/CAIT) GST grievance lists;
  - reading ICAI's own GSTR-9 representation text.
- No official national count of ASMT-10/DRC-01 notices was found. No Lok Sabha reply gave one.

**Tagging.** [source] is a figure stated in the linked source. [computed] is my arithmetic. [estimate] is reasoning, labelled. [vendor claim] marks software-vendor content, which is kept separate and is not evidence of pain.

---

## 2. Which grievances repeat across bodies (summary table)

| # | Grievance (CA-work framing) | Distinct sources | Bodies that raised it | When it hits |
|---|---|---|---|---|
| P1 | Annual return (GSTR-9/9C) squeeze: form complexity, late utilities, audited-data dependency, overlapping deadlines | 6 | BCAS, APTPCA, STBA Delhi, MCTC, MPTLBA + CTPA Indore; one CA quoted in press | Seasonal, Oct–Dec every year (due 31 Dec) |
| P2 | Flood of system-generated scrutiny notices (ASMT-10, DRC-01A/01C, SCNs): vague, repetitive, short or varying reply windows, often for old years | 9 | ICAI IDT Committee, CTPA + MPTLBA Indore, AITF Ludhiana, FOCIA Coimbatore, FISME, GST Council (57th), practising CA (taxguru), MPTLBA (ITC share) | Year-round, in drives (ASMT-10 for FY 2024-25 issued Aug–Oct 2026) |
| P3 | Notices missed on the portal leading to ex-parte orders; no single case tracker | 5 | ICAI, FOCIA, APTPCA, FISME, plus a GSTN portal change [snippet] | Episodic, but costly when it hits |
| P4 | Monthly ITC matching (GSTR-2B / IMS) burden, now heading to a hard lock from April 2027 | 7 | KSCAA, FISME, MPTLBA, BCAS, ICAI, GST Council (57th), consultation coverage (calcguru) | Monthly (2B ~14th, 3B 20th); step-change Apr 2027 |
| P5 | Buyer loses ITC for supplier's default or for missing the Sec 16(4) cut-off | 4 | FISME, APTPCA, GST Council 57th (committee formed), BCAS | Surfaces in scrutiny/adjudication, often years later |
| P6 | No legal route to correct a genuine past error once time limits pass | 4 | BCAS, APTPCA, FISME, Khaitan (Council commentary) | Surfaces during scrutiny |
| P7 | Monthly deadline crunch plus portal congestion (GSTR-1 11th, 3B 20th): JSON upload errors, 2B delays, timeouts | 5 | MCTC (x2), TPAA Punjab, Taxscan (portal downtime), GSTN Table 12 glitch [snippet] | Monthly; worst in festival months (Oct/Nov) |
| P8 | Constant form and system change with too little lead time | 5 | FISME (x2), BCAS, STBA, CAclubindia report on GSTR-9 bodies | Each change; clusters before Dec |
| P9 | GSTAT appeals: backlog, broken e-filing portal, hard 2026 deadline | 6 | KSCAA, MCTC, Karnataka CA Assn, ICAI (feedback call), GSTAT President, practising CA | Episodic, 2026 (Jun–Jul deadline, then 60-day token window) |
| P10 | Small-taxpayer penalties, late fees, 3-year return bar, cancelled registrations | 3 | APTPCA, GST Council 57th (Khaitan), CAclubindia (late-fee figure) | Backlog; FY 2022-23 annual returns blocked after 31 Dec 2026 |
| P11 | Refund delays lock working capital | 3 | ICAI, FISME, World MSME Forum (Ludhiana) | Exporters / inverted duty; continuous |
| P12 | Sept 2025 rate change adds reconciliation work to the FY 2025-26 annual return | 1 (+1 snippet) | APTPCA | This Dec (FY 2025-26 GSTR-9) |

---

## 3. The pains, with evidence

### P1. GSTR-9 / 9C annual return squeeze (6 distinct sources)

**Who feels it.** Practising CAs and tax consultants who prepare annual returns and reconciliation statements, especially for clients above ₹2 crore (GSTR-9) and ₹5 crore (GSTR-9C) turnover [source: CAclubindia 27-12-2025].

**When.** Every October to December. It collides with the tax audit and ITR deadlines before it and the Sec 73/74 adjudication time-limits in the same December.

**Cost**
- Time: three years of data must be cross-linked for one annual return.
- Risk: late fee of ₹200/day (₹100 CGST + ₹100 SGST), capped at 0.5% of turnover [source: CAclubindia 27-12-2025].
- Stress: the extension request recurs every year (2022, 2025, 2026). The Delhi bar says it "continues to recur year after year without any lasting resolution" [source: STBA 12-08-2026].

**Evidence**
- **BCAS** (CA society, ~11,500 members), follow-up representation dated 29/12/2025 to the FM, CBIC, the GST Council and the Maharashtra Commissioner. https://bcasonline.org/wp-content/uploads/2025/12/BCAS-GSTR-99C-Follow-up-Representation-2912.pdf
  - "This effectively mandates the compilation and cross-linking of three years' compliance data in order to correctly and completely discharge the annual reporting obligations for FY 2024-25."
  - "require taxpayers and professionals to fundamentally re-design long-standing reconciliation workbooks and internal processes, and to re-map data flows"
  - On audited data: "due to the extension of tax audit due dates from 30th September to 10th November, the audited financial data required for GSTR-9/9C became available only after mid-November."
  - On overlap: "during November and December 2025, taxpayers and their advisors have been simultaneously engaged in responding to show cause notices, preparing submissions and attending personal hearings, alongside year-end and annual return compliances."
  - On Table 8A: auto-population was "realigned to the document date, irrespective of the GSTR-2B period". BCAS says this "further adds to the complexity of reconciliation and tracing of ITC across periods."
- **APTPCA** (AP Tax Practitioners & Consultants Assn: advocates, CAs, tax practitioners), representation dated 3rd October 2026 for the 57th Council meeting. https://taxguru.in/wp-content/uploads/2026/10/APTPCA-Seeks-GST-Amnesty-ITC-Relief-GSTR-99C-Due-Date-Extension-to-31-March-2027.pdf
  - "Portal readiness: the online forms and offline utilities for the annual return of FY 2025-26 are yet to be made fully operational on the common portal."
  - "Overlapping compliances: tax practitioners and auditors are occupied with tax audit reports … the due dates for which stand extended to 21st October 2026 and 21st November 2026"
  - The association asks for the due date to move to 31 March 2027.
- **Sales Tax Bar Association, Delhi**, letter dated 12 Aug 2026 (Ref STBA/2026/35). https://taxguru.in/goods-and-service-tax/sales-tax-bar-association-seeks-early-activation-gstr-9-gstr-9c-utilities-fy-2025-26.html
  - "At present, the filing utilities for GSTR-9 and GSTR-9C are yet to be enabled."
  - It says this "defeats the very purpose of annual reconciliation and increases the likelihood of inadvertent reporting errors"
  - It asks to "Establish a predictable timeline for release of the annual return utilities every financial year."
- **CAclubindia news, 27-12-2025** (BCAS, MPTLBA, CTPA Indore, MCTC all sought extension). https://www.caclubindia.com/news/gstr-9-gstr-9c-deadline-extension-sought-as-compliance-complexities-rise-25985.asp
  - The bodies cite "significant compliance difficulties arising from multiple amendments to forms and persistent technical issues"
  - Late guidance left "insufficient time to fully understand and correctly implement the revised requirements."
  - MCTC: "the scale and timing of changes make timely compliance extremely difficult"
- **MPTLBA + CTPA Indore**, Free Press Journal, 27 Feb 2022. This shows the same demand four years earlier. https://www.freepressjournal.in/indore/indore-demand-to-extend-date-for-filing-annual-gst-return
  - "Without reconciliation, the returns can't be filed."
  - The MPTLBA president asked for annual-return deadlines more than 90 days after the ITR deadline.
- **A CA in the press** (CA Nitin Kaushik, FCA; whether he is in practice is not stated), Business Today, 24-12-2025. https://www.businesstoday.in/personal-finance/tax/story/nobody-talks-about-gstr-9-till-a-notice-hits-ca-flags-risks-for-overlooking-gstr-9-filing-508110-2025-12-24
  - "The GST Annual Return is something nobody talks about—until a notice arrives."
  - "The system is no longer asking, 'Did you file?' It's asking, 'Does your story make sense?'"

**Status.** I could not confirm whether either year's extension was granted (search budget exhausted). Per Taxmann [snippet, updated 6-12-2026], no FY 2025-26 extension had been notified as of 30-10-2026.

### P2. A flood of system-generated scrutiny notices (9 distinct sources)

**Who feels it.** CA firms whose clients are MSMEs, traders and manufacturers. The firm does the reply drafting and the data gathering.

**When**
- Year-round, in drives. ASMT-10 notices for FY 2024-25 were issued in MP (Aug 2026) and in Punjab (Sep–Oct 2026).
- Notices also arrive for returns 4–6 years old.

**Cost**
- Reply windows are short and inconsistent.
- The penalty is out of proportion on small demands: 10% or ₹10,000, whichever is higher, which "has meant a penalty several times the tax on small demands" [source: Khaitan].
- Professional cost can exceed the amount in dispute [FISME, via KNN snippet].

**Evidence**
- **CTPA Indore + MP Tax Law Bar Assn**, Free Press Journal, 22 Aug 2026. https://www.freepressjournal.in/indore/gst-asmt-10-notices-raise-concern-over-varying-response-deadlines
  - "numerous practical and legal questions have arisen concerning the additional information, documents and data requested"
  - "The setting of varying and extremely short timeframes across different cases is creating undue compliance pressure"
  - Reply periods seen: 9, 11, 13, 15, 17, 21 or 23 days, against the 30 days experts cite under Sec 61 [source].
- **All Industries & Trade Forum, Ludhiana** (business owners), Tribune, 3 Oct 2026. https://www.tribuneindia.com/news/ludhiana/tool-of-harassment-ludhiana-industrialists-irked-over-thousands-of-gst-dept-notices/
  - 40,000–50,000 ASMT-10 scrutiny notices to MSMEs across Punjab in recent months [source; the forum's own estimate, not an official count].
  - Notices are described as routine or system-generated, repetitive, or based on already-reconciled data.
  - "An MSME can't be expected to finance the government."
- **FOCIA Coimbatore** (MSME federation), KNN India, 4 Jun 2026. https://knnindia.co.in/news/newsdetails/msme/coimbatore-msmes-urge-tamil-nadu-govt-to-restrict-sgst-section-74-notices-to-only-fraud-cases
  - FOCIA asks that Sec 74 be "reserved for cases involving fraud or deliberate tax evasion" (the article's wording).
  - Per the search snippet: notices for "return filing delays, tax mismatches and HSN code discrepancies" [snippet].
- **ICAI GST & Indirect Taxes Committee**, practical-issues report, Aug 2025.
  - CAclubindia, 30-08-2025: "Taxpayers should be given at least seven working days to respond to Form DRC-01A intimations." https://www.caclubindia.com/news/icai-recommends-key-suggestions-on-practical-issues-in-gst-25332.asp
  - a2ztaxcorp, 29-08-2025: ICAI asks for a "unified "Case Tracker" for proceedings". https://a2ztaxcorp.net/icai-issues-suggestions-on-practical-gst-challenges/
- **GST Council, 57th meeting (8 Oct 2026)**, as summarised by Khaitan & Co. ERGO. https://www.khaitanco.com/sites/default/files/2026-10/ERGO-57TH%20GST%20COUNCIL%20MEETING.pdf
  - The Council recommended a circular on notice quality and a minimum threshold of INR 10,000 for issuing SCNs.
  - Khaitan comment: "Frivolous, sketchy notices lacking in basic details have been a major pain point requiring repeated judicial review across the country."
  - Khaitan comment: "the volume of low-value, system-generated notices has made the cost of contesting them disproportionate."
- **Practising CA** (CA Varun Gupta, Delhi), taxguru, 1 Sep 2026. https://taxguru.in/goods-and-service-tax/gst-notices-rise-key-issues-itc-turnover-rcm-bills.html
  - "GST administration is becoming progressively data-driven."
  - "One of the most common areas of GST scrutiny is the reconciliation of turnover and output tax."
  - "Input Tax Credit continues to be one of the most frequently scrutinised areas under GST."
- **FISME memorandum to CBIC** (taxo.online syndication of Business Standard), 07-08-2026. https://taxo.online/?p=550349
  - Asks for "mandatory reconciliation before show-cause notices", "consolidated notice dashboards" and "issue-wise proceeding locks".
  - Complains of repeated litigation on issues already examined, and of FY 2017-18 to 2022-23 procedural errors still unresolved.
- **MP Tax Law Bar Assn / CAs**, CAclubindia, 14-01-2025: about 10% of all GST department notices relate to ITC discrepancies, "according to chartered accountants" [source; no method given]. https://www.caclubindia.com/news/tax-professionals-urge-govt-to-enhance-gst-ims-for-better-compliance-24378.asp
- **Karnataka UPI-data notices, July 2025** [snippet]. The Commissioner of Commercial Taxes is quoted: "We have identified 14,000 cases so far". Other reports give ~9,000 and ~6,000 notices. https://www.businesstoday.in/india/story/show-us-your-exemptions-well-close-it-gst-official-breaks-down-upi-based-notices-in-karnataka-485920-2025-07-23

**Volume gap.** No official national count of ASMT-10/DRC-01A/DRC-01C notices was found. Every figure above is regional or comes from an association.

### P3. Notices missed on the portal leading to ex-parte orders (5 distinct sources)

**Who feels it.** Small and rural taxpayers, and the CA who learns about a notice only when a demand order arrives.

**When.** Episodic.

**Cost.** Ex-parte demand. The 3-month window for rectification under Sec 161 lapses, so the only way out is a writ or an appeal [APTPCA].

**Evidence**
- **ICAI** (CAclubindia, 30-08-2025): "Both electronic and physical delivery of notices should be mandatory to avoid ex-parte orders."
- **FOCIA**, KNN 4-6-2026: "notices are often uploaded only on the GST portal, resulting in missed responses from taxpayers and consultants" (the article's paraphrase of FOCIA). FOCIA asks for "mandatory dispatch of notices through registered posts in addition to portal-based communication".
- **APTPCA**, 3-10-2026: "A large number of orders under Sections 62, 63, 73, 74, 129 and 130, many of them passed ex parte, contain apparent errors such as computational mistakes, duplicate demands and demands contrary to subsequent clarifications, but the time for rectification has lapsed."
- **FISME** 07-08-2026: asks for "consolidated notice dashboards".
- **GSTN portal change** [snippet, CAclubindia Feb 2026]: the "Additional Notices" tab was merged into "Notices and Orders". https://www.caclubindia.com/news/gst-portal-major-update-additional-notices-merged-with-notices-orders-26158.asp

### P4. Monthly ITC matching (GSTR-2B and IMS) burden, heading to a hard lock (7 distinct sources)

**Who feels it**
- CA firms filing GSTR-3B monthly for many clients.
- Clients with high invoice volume. KSCAA cites more than 500 invoices.

**When**
- Monthly: 2B is generated around the 14th, and 3B is due on the 20th.
- A step change is coming. ITC in GSTR-3B must equal GSTR-2B from the April 2027 return period, if the draft rules are notified.

**Cost**
- Invoice-by-invoice work on the portal.
- Interest exposure when credit notes are rejected or deemed accepted.
- Once the lock applies, any unreconciled item becomes permanent for that return.

**Evidence**
- **KSCAA** (Karnataka State CA Assn) to the CBIC Chairman, 28 June 2025. https://taxguru.in/goods-and-service-tax/representation-issues-faced-gst-payers-respect-ims.html
  - "action (accept/reject/hold) can be taken only by searching for individual invoices, which is highly impractical." For taxpayers with more than 500 invoices, this pushes them toward third-party software.
  - "Multi-layered compliance requirements such as IMS be made optional or relaxed for SMEs."
  - "there is no statutory provision or official guidance that clearly defines the legal implications of these actions."
- **FISME** (700+ SME associations), Tribune/PRNewswire, 22 Jan 2025: "Businesses are being given just two weeks between the API release and the IMS go-live". https://www.tribuneindia.com/news/business/msmes-facing-ims-challenge-fisme
- **MPTLBA president**, CAclubindia 14-01-2025: "The earlier GSTR-2 form allowed users to accept, reject, modify, and add invoices."
- **ICAI** (a2ztaxcorp 29-08-2025): "restoration of rate column & quarterly summary in GSTR-2B".
- **BCAS**, representation dated November 30, 2026 to the FM, the GST Council and CBIC, on the draft April 2027 rules. https://taxguru.in/wp-content/uploads/2026/12/bcas-seeks-relief-from-gstr-3b-hard-locking-and-gst-return-rectification-limits.pdf
  - On Rule 61(1B): "Eligible ITC missing from GSTR-2B due to portal or supplier-side errors has no remedy within the return"
  - On IMS deemed acceptance: the pending window "is hard to compute. Deemed acceptance reduces ITC automatically."
  - On rejected credit notes: "Reported illustration: Rs. 18,000 tax carries about Rs. 275 interest for one month at 18%." [source]. My check: 18,000 × 18% ÷ 12 = ₹270 [computed].
  - On DRC-03: "Seven days is short where payment follows audit, scrutiny or investigation."
- **57th GST Council**, Khaitan ERGO: the provisions "are to apply from the return for April 2027". Comment: "Once credit flows only through IMS acceptance and the correction window closes, taxpayers lose the flexibility of claiming credit outside GSTR-2B."
- **Consultation coverage**, calcguru, 21-11-2026. https://calcguru.in/tax-updates/gst-alternate-mechanism-gstr-3b-april-2027-consultation/
  - "GSTR-3B should stop being a return in which figures are typed over"
  - Rules 88C/88D (the DRC-01B/01C intimations) would be omitted from a future date.
- **[vendor claim, kept separate]** CAclubindia article by the founder of a reconciliation start-up, 05-03-2026. https://www.caclubindia.com/articles/the-portal-will-block-you-a-cas-survival-guide-to-itc-reconciliation-after-gstr3b-hardlocking-54858.asp
  - Describes CAs who "Manually scan through 500-5,000 rows looking for mismatches".
  - Gives an illustrative 5,040 hours a year for a 30-client practice, which the author labels an estimate. This is not evidence of pain. It is listed only because it states a workload figure.

### P5. Buyer loses ITC for the supplier's default or a missed Sec 16(4) cut-off (4 distinct sources)

**Who feels it.** Clients who are distributors, traders or manufacturers with many MSME suppliers. Their CA has to defend each demand.

**When.** It shows up in scrutiny or adjudication, often years after the purchase.

**Evidence**
- **FISME**, 07-08-2026: MSMEs lose ITC "despite having exercised reasonable due diligence". FISME asks for a statutory safe harbour where the buyer has a valid invoice, received the goods and paid by bank.
- **APTPCA**, 3-10-2026:
  - "Many genuine small taxpayers who availed eligible credit after the cut-off date in these years, owing to reconciliation gaps and delayed returns, now face demands with interest and penalty."
  - It seeks Sec 16(4) relief for FY 2021-22 to FY 2024-25.
- **57th GST Council** (Khaitan): a Committee of Officers will study "protection of a genuine buyer". The Khaitan comment notes "recovery of ITC from bona fide buyers for the supplier's default, often in proceedings under Section 74 or 74A."
- **BCAS**, 30-11-2026: wrong-GSTIN and wrong-head examples where "Taxpayers often discover errors only when the department scrutinises their records."

### P6. No route to correct a genuine past error (4 distinct sources)

**Evidence**
- **BCAS**, 30-11-2026: "Taxpayers often discover errors only when the department scrutinises their records. By then, the statutory or rule-based timelines for amendment have usually expired." It gives the example of ₹10 lakh reported against a wrong GSTIN, with ₹1.8 lakh tax already paid [source], yet the recipient cannot claim the ITC.
- **Khaitan** (57th Council): "Sections 37, 38 and 39 of the CGST Act do not currently allow amendment of a filed GSTR-3B … That gave rise to mismatch intimations under Rules 88C and 88D and, eventually, demands".
- **APTPCA**: a special Sec 161 rectification window, plus the three-year bar that blocks old returns. "Annual returns up to FY 2021-22 are therefore already blocked on the common portal, and those for FY 2022-23 will be blocked after 31st December 2026."
- **FISME**: a one-time settlement for bona fide procedural errors from FY 2017-18 to 2022-23.

### P7. Monthly deadline crunch and portal congestion (5 distinct sources)

**Who feels it.** Every GST-filing CA office around the 11th (GSTR-1) and the 20th (GSTR-3B).

**When.** Monthly. It is worst in festival months. The October return is also the last chance for Sec 16(4) claims for the prior year.

**Evidence**
- **Malad Chamber of Tax Consultants** (MCTC, ~1,350+ members: CAs, advocates, tax practitioners) to the CBIC Chairman, 22/10/2026. https://taxguru.in/?p=1093472
  - Problems cited: "delayed generation of GSTR-2B", "errors in uploading heavy JSON files", "intermittent gateway timeouts".
  - "Last-minute extensions cause immense mental agony and panic."
  - It calls the October return "the most critical filing period of the year".
- **Punjab Accountants Association (TPAA)**, 31 October 2026. https://taxguru.in/wp-content/uploads/2026/10/punjab-accountants-seek-gstr-1-and-iff-deadline-extension-for-october-2026.pdf
  - "taxpayers and accountants will have barely 24 to 48 hours to collect data, verify e-invoices/e-way bills, resolve portal discrepancies, and finalize returns."
- **MCTC** to the Maharashtra State Tax Commissioner and the CM, 19.08.2025: GSTR-3B for July 2025 during floods. Any delay "will unfairly subject them to interest and penalty". https://taxguru.in/wp-content/uploads/2025/08/MCTC-Requests-GSTR-3B-Deadline-Extension.pdf
- **Taxscan**, 15 Oct 2025: the MCA, Income Tax and GST portals were "unreachable for much of a filing day" on multiple occasions (article paraphrase; paywalled). https://www.taxscan.in/top-stories/recurring-mca-it-gst-portal-glitches-affect-ease-of-compliance-as-well-as-wlb-of-professionals-recent-cases-of-downtime-numbered-1434979
- **GSTR-1 Table 12 HSN B2B/B2C split, May–June 2025** [snippet]: GSTN tweeted that "the GST system is only validating the values in Table -12 of GSTR-1 concerning the B2B table which is mandatory". B2C-only filers hit errors. https://www.caclubindia.com/news/gstn-clarifies-only-b2b-section-of-table-12-in-gstr-1-is-validated-24932.asp

### P8. Constant change with too little lead time (5 distinct sources)

- **FISME**, 07-08-2026: asks government to "give at least 3 to 6 months' lead time for major compliance changes" and to provide "sandbox testing and a penalty-free transition period" (article paraphrase).
- **FISME**, 22-01-2025: "The lack of adequate timelines and complex operational processes have been a challenge"
- **BCAS**, 29-12-2025: "Multiple clarifications and FAQs have been issued by GSTN over October–December 2025" during the filing window.
- **STBA**, 12-08-2026: annual-return utilities are released late every year.
- **CAclubindia**, 27-12-2025: GSTR-9 form revisions in June 2024, December 2024 and mid-2025 [source].

### P9. GSTAT appeals in 2026: backlog, broken portal, hard deadline (6 distinct sources)

**Who feels it.** CA firms that do litigation and represent clients in second appeals.

**When.** Episodic.
- The GSTAT portal opened 24-09-2025.
- The backlog deadline was 30-06-2026, with reports of 31-07-2026.

**Cost**
- 10% or 20% pre-deposit [source: MCTC].
- Double payments when the gateway fails.
- Per-page DSC uncertainty.

**Evidence**
- **KSCAA** to the FM, 23 June 2026. https://taxguru.in/chartered-accountant/kscaa-seeks-gstat-appeal-deadline-extension-due-portal-deficiencies.html
  - The portal and checklist "contain contradictory directions regarding fundamental aspects of filing."
  - The portal "provides no offline tool". KSCAA also cites "session timeouts, and page hangs."
- **MCTC** to the FM, 26 June 2026. https://taxguru.in/goods-and-service-tax/mctc-seeks-gstat-appeal-deadline-extension-portal-glitches-hinder-filing.html
  - "Taxpayers are forced to make double payments"
  - DSC "Error 210", and "Server Error 500" on uploads.
  - "Over 4.8 lakh backlog appeals pending" [source].
- **Karnataka CA Association**, Taxscan, 24 Jun 2026: seeks a 3-month extension and says "the portal was operational recently." https://www.taxscan.in/top-stories/ca-association-seeks-month-extension-for-gstat-appeals-flags-portal-glitches-and-procedural-issues-1448145
- **ICAI** called for member feedback on the GSTAT portal in an announcement dated 1 Apr 2026, deadline 15 Apr 2026 [snippet]. The announcement cites "technical glitches on the portal, as well as procedural challenges in filing and hearing processes". https://www.taxscan.in/top-stories/icai-invites-feedback-on-gstat-portal-amid-technical-procedural-issues-1444605
- **GSTAT President** (regulator), Deccan Chronicle, 21 Aug 2026. https://www.deccanchronicle.com/nation/gstat-chief-expresses-concern-over-low-number-of-cases-filed-with-appellate-tribunal-1981086
  - 74,758 cases filed, against an expected 2–2.5 lakh [source]. That is ≈30–37% of expectation [computed: 74,758 ÷ 250,000 = 29.9%; ÷ 200,000 = 37.4%].
  - About 30,000 more tokens were generated but not yet filed, and about 3.5 lakh first appeals were filed [source].
  - "I was a bit disheartened"
- **Practising CA** (CA Krupanand Bammidi, Hyderabad), taxguru, 30-11-2025: "more than five lakh appeals are expected to be filed." https://taxguru.in/goods-and-service-tax/gstat-appeal-deadlines-clarified-backlog-cases-filed-30-june-2026.html

### P10. Small-taxpayer penalties, late fees, return time-bar, cancelled registrations (3 distinct sources)

- **APTPCA**, 3-10-2026:
  - "The late fee under Section 47 accumulates day by day, and many small taxpayers and closed businesses are unable to bear it."
  - It seeks amnesty for GSTR-9, 9C, 4 and 10, and revocation of registrations cancelled under Sec 29(2)(b)/(c).
- **57th Council** (Khaitan):
  - Recommends waiving the late fee for taxpayers with turnover up to ₹5 crore who file within the month the return was due.
  - Khaitan's comment: small taxpayers "commonly miss the GSTR-3B due date by a few days because of cash flow or reconciliation constraints".
- **CAclubindia**, 27-12-2025: GSTR-9 late fee is ₹200/day, capped at 0.5% of turnover [source].

### P11. Refund delays (3 distinct sources)

- **ICAI**, Aug 2025: wants a "faceless, automated, and time-bound refund mechanism".
- **FISME**, 07-08-2026: "delayed refunds continue to lock up working capital". It asks for refunds within 30–45 days.
- **World MSME Forum**, Tribune Ludhiana, 3-10-2026: some MSMEs waited up to six months for refunds [source].
- The 57th Council recommended system-based provisional refunds (Khaitan).

### P12. Sept 2025 rate change adds reconciliation work to FY 2025-26 (1 distinct source, plus 1 snippet)

- **APTPCA**: "FY 2025-26 includes the GST rate changes effective from 22nd September 2025, which call for additional reconciliation work."
- [snippet] Business Standard, Sep 2025: a CBIC circular on trade discounts and credit notes "shifted compliance obligation and cash-flow pressure onto FMCG distributors". https://www.business-standard.com/amp/industry/news/experts-flag-tax-credit-blockage-for-fmcg-distributors-despite-gst-relief-125092800121_1.html
- **Thin.** This rests on one representation.

---

## 4. Willingness-to-pay and tool-spend signals (from this channel)

This channel asks the government for relief, not vendors for products. The signals below are indirect.

1. **KSCAA says the portal pushes firms to third-party software.** IMS bulk action is missing for more than 500 invoices, so taxpayers are pushed "toward third-party software" (taxguru summary of the 28-06-2025 representation). This is a CA body acknowledging that firms pay for tools to work around portal gaps.
2. **CA and MSME bodies ask the state to build workflow tools.**
   - ICAI asks for a "unified "Case Tracker"".
   - FISME asks for "consolidated notice dashboards" and "issue-wise proceeding locks".
   - KSCAA asks for an offline GSTAT utility.
   - MCTC asks for a ticket mechanism for portal failures.
   - These describe the tool they want even though the request is addressed to the state.
3. **Firms rebuild their spreadsheets when forms change.** BCAS: professionals must "fundamentally re-design long-standing reconciliation workbooks". The current tool for the annual return is in-house Excel, rebuilt whenever the form changes.
4. **The ₹ exposure that justifies spend**
   - Interest on rejected credit notes: ~₹275 a month per ₹18,000 of tax [source: BCAS].
   - Non-fraud penalty floor: ₹10,000, "several times the tax on small demands" [source: Khaitan].
   - GSTR-9 late fee: ₹200/day [source].
   - GSTAT pre-deposit: 10% or 20% [source].
   - Ex-parte demands with the rectification window lapsed [APTPCA].
5. **The size of the organised profession that signs these letters**
   - BCAS: 11,500+ members.
   - MCTC: 1,350–1,398 members.
   - FISME: 700+ associations.
   - These show how far each grievance reaches. They are not buyer counts.
6. **The professional cost of contesting small notices.** The Council's ₹10,000 SCN threshold rests on the view that contesting is disproportionate (Khaitan). Some low-value notice work may disappear once it is enacted.
7. **[vendor claim]** A reconciliation vendor estimates ~5,040 hours a year of manual ITC matching for a 30-client practice. This is illustrative, by a vendor, and not evidence.

---

## 5. Surprises

1. **The government is about to turn monthly ITC reconciliation into a hard gate.**
   - From the April 2027 return period (if the draft rules are notified after the 1–30 Nov 2026 consultation), GSTR-3B ITC must equal GSTR-2B.
   - IMS gets legal force, and deemed acceptance of credit notes applies.
   - Rules 88C/88D (the DRC-01B/01C mismatch intimations) are to be omitted.
   - The kind of notice CAs see will shift. Fewer "3B vs 1/2B" intimations are likely. The work moves to before filing, where an unreconciled item is locked in.
   - This is the biggest dated change in the record.
2. **₹10,000 minimum for show-cause notices**, applied to pending matters as if it had always applied (57th Council). If enacted, part of the low-value notice load disappears. What remains would be larger, more contested cases.
3. **GSTAT filings came in far below expectation.** 74,758 against an expected 2–2.5 lakh, and the President was "disheartened". The backlog of disputes is large (4.8 lakh cited by MCTC; 5 lakh+ expected by a CA). Second-appeal work for most firms may be smaller than feared.
4. **Most monthly extension requests are about compressed calendars and the portal, not the law.** Diwali, floods, 2B delays, JSON upload errors. The pain is the working window, not the knowledge.
5. **The annual-return extension request is chronic.** MPTLBA/CTPA asked in 2022, BCAS and four others in 2025, APTPCA and STBA in 2026. Each time the reasons are late utilities, form changes and overlap with the audit/ITR season.
6. **Notices for old years.** FISME cites FY 2017-18 to 2022-23. The three-year bar now blocks old annual returns (FY 2021-22 already; FY 2022-23 after 31-12-2026). So a firm may be unable to *fix* an old year while still being asked to *defend* it.
7. **Notice delivery is itself a grievance.** ICAI, FOCIA and APTPCA all link missed portal notices to ex-parte orders.

---

## 6. Gaps (what this channel did not answer)

- **No official national notice count** (ASMT-10, DRC-01A, DRC-01C, SCNs) for 2025-26. The volume figures above are regional or from associations (Punjab 40–50k, Karnataka 6–14k).
- **Outcome of the GSTR-9 extension** for FY 2024-25 and FY 2025-26 is not confirmed. Search budget ran out.
- **National chambers (FICCI, CII, PHDCCI, CAIT, FKCCI, Gujarat Chamber):** their GST grievance lists were not read.
- **ICAI's own GSTR-9 representation**, the full ICAI practical-issues PDF, and the ICAI pre-budget indirect-tax memorandum were not read. Only press summaries were used.
- **Hindi-language representations:** one query only. It returned news (Meerut, Karnataka) but no Hindi memorandum text.
- **E-invoicing threshold changes and GSTR-1A:** no representation found in this pass.
- **Firm-level cost:** representations almost never state hours or fees per notice or per annual return. Time-cost per firm must come from other teams (forums, interviews).
- **Bias of this channel:** it over-represents Maharashtra, Karnataka, MP, AP and Delhi bodies that publish on taxguru/taxscan, and under-represents small-town practitioners who do not write representations.
