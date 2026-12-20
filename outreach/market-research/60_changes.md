# Team 60: GST compliance changes 2024-2026 and how practitioners reacted

Date of research: 2026-12-16
Channel: rule changes (IMS, GSTR-3B locking, GSTR-1A, Table 12 HSN, e-invoice 30-day limit, two-slab rates from 22 Sep 2025, MFA/OTP, B2C reporting, plus the proposed April 2027 "alternate mechanism") and what CA bodies, practitioners and business owners said about them.
Scope: this note studies CA firms and their clients. It does not review any product.

---

## 1. Method

**Queries run:** 37 attempted, 33 returned results.
- 1 blocked: Reddit (`reddit.com` is not reachable by the search tool).
- 3 blocked by the shared search budget running out near the end: a Hindi query on traders and IMS, a query on GSTAT appeal backlog, and one on opening-balance errors in the Electronic Credit Reversal and Reclaimed Statement (ECRS).

**Languages:** English plus two Hinglish queries ("IMS GST kya hai CA problem hindi pending reject", "GSTR 3B galti sudhar lock ... GSTR-1A kaise kare"). Both Hinglish queries returned only English pages. The Devanagari query never ran (budget). **Hindi-language practitioner voice is therefore missing.**

**Sources read in full or in part:** 31 pages fetched. 4 more were seen only as search snippets and are marked [snippet].
- Practitioner bodies: KSCAA (2 letters), BCAS (2 letters), Malad Chamber of Tax Consultants, Karnataka CA Association, ICAI (via Taxscan/StudyCafe), MP Tax Law Bar Association (via CAclubindia).
- Law firm: LKS / Lakshmisri.
- Forums: 4 CAclubindia threads.
- News: Taxscan ×5, CNBC-TV18 via TAXO, Business Today, India Today NE, Oneindia, AngelOne, PR Newswire.
- Regulator: the CBIC/GST Council public-consultation note on the alternate mechanism for GSTR-3B (93-page PDF, read via text extraction).

**Failed or blocked:**
- Business Standard ×2 (HTTP 403).
- ThePrint (bot check).
- CAalley (HTTP 410).
- The Secretariat (headline only).
- Taxscan articles are paywalled after the first paragraphs. Several had no named speaker in the visible text.

**Rules followed:**
- Vendor pages (Tally, Zoho, ClearTax, etc.) are tagged [vendor claim] and are not counted as evidence of pain.
- Quotes are verbatim as returned by the fetch tool. Long forum replies were summarised by the tool and are marked "summary".

**Speaker caution:** Many CAclubindia "articles" and "expert" replies are not by practising CAs. One is by a student. One is by a non-CA startup founder. Some replies are signed by "Tax Consultant" or "Automation Expert", and one carried product promotion. Each is tagged below with the role the page shows.

---

## 2. What changed, in one table

| Change | Effective | New work it created for the firm | Main error mode |
|---|---|---|---|
| IMS (accept / reject / pending on every inward record) | Oct 2024 (dashboard). Credit-note "pending" option from Oct 2025 period | A per-document decision every month before GSTR-2B is final. Recomputing 2B if you act late. Following up with suppliers | Wrong rejection, especially of credit notes, adds liability and interest for the supplier. Deemed acceptance |
| GSTR-3B Table 3 hard-lock (outward liability from GSTR-1/1A/IFF) | July 2025 period (deferred from Jan 2025). Table 3.2 non-editable around Nov 2025 [snippet] | Every outward error must be fixed in GSTR-1A before 3B is filed | A missed GSTR-1A window means paying the wrong tax, then chasing a refund |
| GSTR-1A (same-period amendment) | July 2024 | An extra correction step between GSTR-1 and 3B | The window closes the moment 3B is filed |
| 3-year bar on filing old returns | From July 2025 period, enforced on the portal Aug–Oct 2025 [snippet, dates differ across sources] | Clearing old non-filers, suspended or cancelled clients | Returns that can never be filed |
| Table 12 HSN phase III (dropdown, B2B/B2C split, Table 13 mandatory) | May 2025 period | Mapping client item masters to valid HSN, writing descriptions, splitting B2B and B2C | Codes missing from the dropdown. B2C-only filers blocked. Dummy ₹1 entries used as a workaround |
| E-invoice 30-day reporting limit lowered to AATO ≥ ₹10 cr | 1 Apr 2025 | Watching each client's turnover against the threshold. Making sure the IRN goes in within 30 days | IRP refuses late IRNs. The buyer's ITC is lost or delayed |
| Two-slab rates (5% / 18% / 40%) | 22 Sep 2025 | Rate masters, transition stock, credit notes and advances that straddle the date, inverted-duty refunds | Wrong rate on credit notes and advances. Working capital stuck in refunds |
| MFA / OTP login | Phased from Dec 2023, wider in 2025-26 [snippet] | Logging in needs an OTP on the client's registered mobile or email | Locked out on due dates. OTP delays |
| **Proposed: "alternate mechanism", GSTR-3B fully derived (liability and ITC)** | **Return period April 2027** (GST Council 57th meeting, 8 Oct 2026; consultation closed 30 Nov 2026) | All correction moves upstream into GSTR-1/1A/IFF, IMS, ECRS, the RCM statement, PMT-04 and PMT-10 | No direct edit in 3B at all. Opening-balance errors could cap genuine claims |

---

## 3. Pains, with evidence

Ranked by a mix of source count and stated cost. "Distinct sources" counts different organisations or authors. The same press release reprinted on two sites counts once.

### P1. IMS turned ITC into a monthly per-invoice decision, and the tool does not let you fix what you see
- **Who:** CA firms doing monthly GSTR-3B for trading and manufacturing clients. SMEs on basic accounting software. Suppliers whose credit notes get rejected.
- **When:** Monthly, before GSTR-2B generation on the 14th and before 3B on the 20th.
- **Cost:**
  - Money (interest). BCAS's own illustration: "Rs. 18,000 tax carries about Rs. 275 interest for one month at 18%" [source: BCAS]. Check: 18,000 × 18% × 31/365 = ₹275 [computed].
  - Industry-body estimate of ₹1.5 lakh a year in extra compliance cost per MSME [source: ISF, no method given].
  - Risk: double tax for the supplier, plus lost ITC.
- **Distinct sources:** 7.

Evidence:
- KSCAA representation to the CBIC Chairman, 28 Jun 2025 (posted 29 Jul 2025). Speaker: CA association.
  - "Taxpayers with more than 500 invoices are unable to view a complete list on the portal."
  - "the system does not permit a negative entry in Table 4B(1) of the Form GSTR 3B."
  - "the portal presently adds back only the credit note value to outward supplies."
  - "Multi-layered compliance requirements such as IMS be made optional or relaxed for SMEs."
  - "there is no statutory provision or official guidance that clearly defines the legal implications."
  - https://taxguru.in/goods-and-service-tax/representation-issues-faced-gst-payers-respect-ims.html
- MP Tax Law Bar Association president, via CAclubindia, updated 14 Jan 2025. Speaker: tax bar body.
  - "The current IMS, however, restricts taxpayers to just three options: accept, reject, or pending."
  - "This creates a dependency on suppliers for invoice corrections."
  - The same story says chartered accountants put about 10% of GST notices down to ITC discrepancies (article paraphrase, no named CA).
  - https://www.caclubindia.com/news/tax-professionals-urge-govt-to-enhance-gst-ims-for-better-compliance-24378.asp (repeated at https://blog.saginfotech.com/tax-experts-govt-make-gst-ims-user-friendly, counted once)
- SAG Infotech blog, 21 Oct 2024. Speaker: unnamed "tax experts" (journalist summary).
  - "may add another layer of compliance to the GST taxpayers, tax experts mentioned."
  - "Unintentional dismissal of credit notes may unfairly increase suppliers' tax obligations."
  - https://blog.saginfotech.com/ims-add-extra-compliance-layer-gst-taxpayers-experts
- CNBC-TV18 via TAXO, 27 May 2025. Speakers: unnamed sources, and former CBIC chairman Najib Shah.
  - "the system has not been well accepted by the taxpayers"
  - Keeping systems in sync "has become a significant operational bottleneck."
  - Shah: "Every invoice will now need a validation of either acceptance or rejection for it to be considered for the purpose of ITC."
  - https://taxo.online/?p=535308
- India SME Forum president, PR Newswire, 1 Apr 2025. Speaker: business association.
  - "The businesses are looking at an additional expense of Rs. 1.5 Lakhs per annum to ensure they are complaint." (sic)
  - https://www.prnewswire.com/in/news-releases/msmes-cannot-afford-additional-inr-1-5-lakhs-per-year-as-cost-of-compliance-due-to-ims-india-sme-forum-302417019.html
- CAclubindia expert thread, 25 Nov 2025 and 14 Nov 2026. Querist and an expert, plus a CCI Pro member; designations not shown as CA.
  - Ram Avtar Singh: "In the Future, do not reject. Keep pending, you will get one month time for clarification from the party."
  - Aashok Kumar Sharma: "Rejecting both documents protects you, but it usually leaves the supplier paying tax twice."
  - https://www.caclubindia.com/experts/clarification-on-gst-ims-rejection-of-invoice-credit-note-and-itc-claim-on-subsequent-invoice-2956589.asp
- BCAS representation, 30 Nov 2026. Speaker: CA society, 9,000+ members.
  - On IMS deemed acceptance: "The pending window (next-to-next month, capped at the end of the month of the due date) is hard to compute. Deemed acceptance reduces ITC automatically."
  - https://taxguru.in/wp-content/uploads/2026/12/bcas-seeks-relief-from-gstr-3b-hard-locking-and-gst-return-rectification-limits.pdf

### P2. GSTR-3B locking: mistakes can no longer be fixed at the last step, and from April 2027 nothing in 3B will be editable
- **Who:** Every CA firm filing 3B. Hardest hit: clients with clerical GSTR-1 errors (wrong place of supply, wrong tax head), DRC-03 payers, and RCM-heavy clients.
- **When:**
  - Monthly, between the GSTR-1 due date (11th) and 3B filing (20th).
  - Episodic: when an error is found after 3B is filed.
  - A one-time cliff at the April 2027 return period.
- **Cost:** Risk and cash. Tax paid twice or under the wrong head. Refunds delayed. Litigation.
- **Distinct sources:** 7.

Evidence:
- LKS Attorneys (R. Sahana, Partner), 19 Jun 2025. Speaker: law firm.
  - Hard-locking "removes the practical ability to make corrections at the time of filing."
  - "the taxpayer may face cash flow issues and delayed refunds"
  - "potentially resulting in involuntary tax liability without express legal sanction."
  - The firm expects "a surge of litigation relating to revision of returns."
  - https://www.lkslaw.com/insights/articles/hard-locking-gstr-3b-a-new-compliance-milestone-and-its-pitfalls
- CAclubindia news, updated 28 Jan 2025 (GSTN advisory text). Speaker: regulator via journalist.
  - Deferred because "various requests have been received from the trade seeking time for the same."
  - https://www.caclubindia.com/news/gstn-defers-hard-locking-of-auto-populated-liability-in-gstr-3b-24443.asp
- CBIC / GST Council consultation note, 57th meeting 8 Oct 2026. Speaker: regulator.
  - "some taxpayers are either not using or not properly using these facilities and continue to manually edit auto-populated details in FORM GSTR-3B, resulting in continued issuance of demand notices"
  - "any amendment/correction of liability will be done through FORM GSTR-1/1A/IFF instead of directly amending auto-populated values in FORM GSTR-3B"
  - The note proposes this "may be brought into force from the return period of April, 2027."
  - https://taxguru.in/wp-content/uploads/2026/11/note-on-proposed-alternate-mechanism-for-making-amendment-of-liabilities-and.pdf
- BCAS representation, 30 Nov 2026, on the draft rules. Speaker: CA society.
  - Rule 61(1B), ITC must equal GSTR-2B: "Eligible ITC missing from GSTR-2B due to portal or supplier-side errors has no remedy within the return, major contention is the data lag from the ICEGATE Portal"
  - PMT-02A/02B caps: "Opening balances and portal-computed errors can cap legitimate claims."
  - DRC-03 within 7 days: "Seven days is short where payment follows audit, scrutiny or investigation."
  - Same URL as above.
- ICAI practical FAQs on GSTR-3B, via Taxscan, 19 May 2026. Speaker: CA institute.
  - The FAQs address "wrong ITC reversals, reclaim reporting, RCM credit classification, IMS credit notes and Rule 42/43 adjustments."
  - https://www.taxscan.in/top-stories/practical-challenges-in-gstr-3b-filing-icai-clarifies-itc-reversals-rcm-and-ims-issues-1446193
- ICAI submission on the draft alternate mechanism (19 pages), via StudyCafe, 1 Dec 2026. Speaker: CA institute (topics only).
  - It covers IMS and credit notes, PMT-10, PMT-04, DRC-03, ECRS and RCM statements.
  - https://studycafe.in/icai-submits-suggestions-on-draft-alternate-mechanism-for-amendment-of-liability-and-itc-in-gstr-3b-427936.html
- CAclubindia forum "Hard Locking of Tabel 4 of GSTR 3B", 2024-2026. Speakers: "Tax Consultant" and "Finance/Compliance Consultant". They contradict each other.
  - "Manual edits to Table 4 after IMS actions are blocked by design." (Tax Garden, 27 May 2026)
  - "Table 4 (ITC) is still editable on the portal" (Aashok Kumar Sharma, 7 Nov 2026)
  - https://www.caclubindia.com/forum/hard-locking-of-tabel-4-of-gstr-3b-607130.asp
- Lower-weight source: CAclubindia article, 5 Mar 2026, written by a non-CA startup founder. Treat as [vendor claim] / [estimate].
  - "Manually scan through 500-5,000 rows looking for mismatches"
  - Its arithmetic: 30 clients × 12 months × 7 steps × 2 h = 5,040 h, "almost 3 full-time employees". Check: 30×12×7 = 2,520 cycles; ×2 = 5,040 h; ÷ about 1,800 working h a year ≈ 2.8 FTE [computed; the 2 h per step is the author's estimate].
  - https://www.caclubindia.com/articles/the-portal-will-block-you-a-cas-survival-guide-to-itc-reconciliation-after-gstr3b-hardlocking-54858.asp

### P3. Rigid time limits: errors found late, usually at scrutiny, can no longer be corrected even when no tax is lost
- **Who:** CA firms handling notices and scrutiny. Clients with a wrong GSTIN, wrong tax head, or old non-filed returns.
- **When:** Episodic. Usually 1-3 years after the period, when the department scrutinises. Also the s.37(3) cut-off (30 Nov after year end) and the 3-year bar.
- **Cost:** Risk and money. ITC denied or tax paid twice. In BCAS's example, ₹1.8 lakh of tax on a ₹10 lakh invoice is stranded [source].
- **Distinct sources:** 3 (BCAS and LKS fetched; the 3-year bar from advisories as [snippet]).

Evidence:
- BCAS, 30 Nov 2026:
  - "Taxpayers often discover errors only when the department scrutinises their records. By then, the statutory or rule-based timelines for amendment have usually expired."
  - On Rule 61(1A): "Over-reported liability found later has no route for adjustment"
  - Example 1: wrong-GSTIN invoice of ₹10 lakh, ₹1.8 lakh tax paid. The supplier "cannot correct it" and the recipient cannot claim the ITC.
- LKS Attorneys, 19 Jun 2025: once the GSTR-1A window is missed, "the taxpayer has limited recourse" (fetch-tool summary of the article, not verbatim).
- 3-year bar [snippet]:
  - GSTN advisories in Maharashtra GST mirrors, e.g. https://www.mahagst.gov.in/public/uploads/gstnadvisory/1760596541_353%20Barring%20of%20GST%20Return%20on%20expiry%20of%20three%20years.pdf
  - Practitioner worry, per search snippet: it applies "including those whose registrations stand suspended or cancelled".

### P4. Mismatch notices (DRC-01B, DRC-01C) and ITC-discrepancy notices are the downstream cost of all of the above
- **Who:** Notice-handling CAs. Small clients who edited 3B by hand.
- **When:** Episodic, system-generated after filing. A 7-day response window for DRC-01C [snippet].
- **Cost:** Time and risk. "About 10% of all GST notices" relate to ITC discrepancies, per CAs quoted by CAclubindia (article paraphrase, no named CA, no method).
- **Distinct sources:** 3 (CAclubindia news, CBIC note, BCAS).

Evidence:
- The CBIC note admits that editing 3B causes "issuance of demand notices by tax officers and system generated intimations to taxpayers" (URL in P2).
- BCAS, Nov 2026, on the transition: "Periods up to March 2027 stay under DRC-01B and DRC-01C. Pending intimations may outlast the omission." It asks to "Close intimations without further proceedings once the mismatch is corrected through GSTR-1A or IMS."

### P5. The portal fails on due dates, and OTP delays lock practitioners out
- **Who:** All firms. Worst for firms with many clients filing on the same day.
- **When:**
  - Monthly, around the 11th (GSTR-1) and the 20th (3B).
  - Annual: GSTR-9 in December.
- **Cost:** Late fees and interest when no extension comes, plus stress. Extensions, when they come, are announced at the last minute.
- **Distinct sources:** 6. Most are news reports with no named CA in the visible text.

Evidence:
- Taxscan, 21 Apr 2026. Speaker: GSTN.
  - "GSTN regrets technical difficulties experienced in return filing yesterday."
  - The report mentions "strong representations from Chartered Accountants and GST filers".
  - https://www.taxscan.in/top-stories/govt-considering-to-extend-gstr-3b-deadline-gstn-says-it-regrets-technical-glitches-1445172
- Oneindia, 21 Apr 2026. Speaker: journalist; unnamed CA paraphrased.
  - Complaints included "Slow loading of the website" and "Delayed OTP (One-Time Password) delivery."
  - https://www.oneindia.com/india/gstr-3b-deadline-panic-gst-portal-glitches-disrupt-filing-here-s-what-happens-if-you-miss-it-8064911.html
- Taxscan, 9 Jan 2025:
  - "users report being unable to file GSTR-1 returns"
  - On GSTR-9: "error reports fail to generate even after prolonged waiting times."
  - https://www.taxscan.in/gst-portal-glitches-common-issues-cited-taxpayers-and-experts/477365
- Taxscan, 20 Feb 2026:
  - "many users say the system is blocking SGST ITC set-off against IGST unless CGST is fully exhausted"
  - "taxpayers are facing restrictions leading to confusion right before the filing deadline"
  - https://www.taxscan.in/top-stories/cas-frustrated-as-gst-portal-blocks-sgst-itc-despite-gstr-3b-deadline-approaches-1443230
- Taxscan, 15 Oct 2025:
  - MCA, Income Tax and GST portals "reportedly remained inaccessible for large parts of a filing day."
  - https://www.taxscan.in/top-stories/recurring-mca-it-gst-portal-glitches-affect-ease-of-compliance-as-well-as-wlb-of-professionals-recent-cases-of-downtime-numbered-1434979
- KSCAA, 14 Feb 2025. Note: this is about the Karnataka **Professional Tax** portal, not GST, but it is the same OTP pattern.
  - "OTPs are frequently not delivered"
  - "Accountants and consultants face difficulty accessing past data due to the OTP requirement."
  - https://taxguru.in/goods-and-service-tax/kscaa-calls-professional-tax-portal-upgrades-resolve-otp-payment-issues.html

### P6. A compressed monthly window that festivals and floods break
- **Who:** All monthly filers and their CAs. Mumbai/Maharashtra bodies are the ones writing.
- **When:** Every month from the 14th to the 20th. Seasonal shocks: Diwali (Oct–Nov) and monsoon (Jul–Aug).
- **Cost:** About 6 days between GSTR-2B (14th) and the 3B due date (20th) [computed from BCAS's "GSTR-2B generation after the 14th"], for reconciliation, ITC review and arranging funds.
- **Distinct sources:** 2.

Evidence:
- BCAS, 8 Oct 2025, on the Sep-2025 3B due date falling in Diwali:
  - The work involves "reconciliation, data entry, review of Input Tax Credit (ITC) eligibility (often dependent on GSTR-2B generation after the 14th of the month), and fund arrangement for tax payment"
  - The window is "extremely restrictive, if not practically non-existent."
  - https://bcasonline.org/wp-content/uploads/2025/10/Representation-Extension-of-Due-Date-for-Filing-GSTR-3B.pdf
- Malad Chamber of Tax Consultants (1,350+ members), 19 Aug 2025, on the July-2025 3B during the Mumbai floods:
  - "taxpayers across the state are experiencing genuine hardships in meeting compliance requirements within the stipulated time."
  - https://taxguru.in/wp-content/uploads/2025/08/MCTC-Requests-GSTR-3B-Deadline-Extension.pdf

### P7. Table 12 HSN phase III broke filing for small B2C-only clients and forced workarounds
- **Who:** Firms with many small retail (B2C-only) clients, and clients whose item masters lack proper HSN codes.
- **When:** A one-time shock (May 2025 period, due 11 Jun 2025), then monthly upkeep of HSN masters.
- **Cost:** Deadline-day firefighting. Workaround entries of a ₹1 value at a zero rate.
- **Distinct sources:** 3 (AngelOne/GSTN tweet, CAclubindia student article, indiafilings [snippet]).

Evidence:
- AngelOne news, 10 Jun 2025, quoting GSTN:
  - "the GST system is only validating the values in Table -12 of GSTR-1 concerning the B2B table which is mandatory."
  - The glitch "is preventing businesses with no B2B sales from submitting their returns."
  - https://www.angelone.in/news/economy/new-gstr-1-filing-glitch-b2b-hsn-code-mandatory-creating-issues-for-b2c-businesses
- CAclubindia article, 11 Jun 2025, by a student:
  - "An error is noted regarding the missing HSN-wise summary for B2B supply in table number 12."
  - The ₹1 workaround is suggested "only because the deadline is 11th June 2025."
  - https://www.caclubindia.com/articles/hsn-summary-error-while-filing-may-2025-gstr1-53644.asp
- [snippet] indiafilings: some HSN codes are missing from the dropdown. Manual entry with a description is the fallback, and filing is rejected without a description.

### P8. The two-slab rate change (22 Sep 2025): which rate applies when, and working capital stuck in inverted-duty refunds
- **Who:** Clients making utensils, packaging, textiles, FMCG distribution. Their CAs handle the refund filings and the transition questions.
- **When:** A one-time transition in Sep–Oct 2025. Then monthly or quarterly refund claims while the structure stays inverted.
- **Cost:**
  - Money. About 10% of working capital tied up monthly; up to ₹12 lakh a month at 100 tonnes; 9–12% interest to bridge the gap [source: business owner in Business Today].
  - Refunds "previously took up to about 90 days" (article summary).
- **Distinct sources:** 2 fetched (Business Today, India Today NE), plus vendor guidance on the transition rules [vendor claim].

Evidence:
- Business Today, 27 Oct 2025. Speaker: Tarun Goyal, cookware manufacturer, Jagadhri (business owner).
  - The problem has "already begun choking the working capital pipeline."
  - His refunds "take a long time."
  - Example: GST of ₹36/kg on scrap against ₹14/kg on finished utensils.
  - https://www.businesstoday.in/amp/magazine/deep-dive/story/how-the-recent-gst-reforms-have-added-to-the-burden-of-msmes-by-creating-an-inverted-duty-structure-in-some-segments-499612-2025-10-27
- India Today NE opinion, 11 Sep 2025. Speakers: academic authors.
  - "the mechanism ends up straining working capital"
  - The refund process is "often burdensome and protracted."
  - https://www.indiatodayne.in/opinion/story/input-tax-credit-and-new-gst-slabs-a-double-edged-sword-for-small-businesses-1276027-2025-09-11
- [vendor claim] Tally, Zoho, TaxGuru explainers. Credit notes after 22 Sep carry the original supply's rate, advances must be split, and transition stock must be tracked. Sources disagree on whether the credit-note date matters.
  - https://tallysolutions.com/gst/old-or-new-gst-rate-on-credit-debit-notes-after-22nd-september-2025/
  - https://www.zoho.com/in/books/academy/taxes-and-compliance/faqs-new-gst-rate-changes-2025.html
- No practising CA quote about transition workload was found. Searched once, nothing.

### P9. E-invoice threshold and 30-day limit: clients cross the threshold without anyone noticing, and nobody agrees on the fix
- **Who:** Growing clients near ₹5 cr / ₹10 cr AATO, and their CAs.
- **When:** Episodic. Often discovered at year-end or at GSTR-9 time.
- **Cost:** Risk. Invalid invoices, buyer ITC lost, penalties.
- **Distinct sources:** 2 (CAclubindia forum; Vivek Jalan FCA, 2023 and so older). Vendor explainer [vendor claim].

Evidence:
- CAclubindia forum, 5 Jan 2025 to 14 Nov 2026. The querist is a business; replies come from an advocate, a "Tax Consultant", a "Finance/Compliance Consultant" and an "Automation Expert".
  - Querist: "but I came to know about the turnover when my GSTR 9 is filed on Dec 31 24...."
  - Reply, Jan 2025: "You can generate e-invoices for the past 9 months through the IRP..."
  - Reply, 14 Nov 2026: "You cannot now generate IRP e-invoices retrospectively for invoices issued from April to December 2024."
  - https://www.caclubindia.com/forum/e-invoice-generation-time-limit-611455.asp
- Vivek Jalan (FCA), CAclubindia, 15 Sep 2023 (the earlier ₹100 cr phase). The IRN deadline can fall after the GSTR-1 and 3B dates, so the buyer "can take the ITC of the Invoice only in December 2023 after the IRN is generated."
  - https://www.caclubindia.com/articles/30-days-time-for-irn-wef-1st-nov-2023-issues-and-pointers-50292.asp

### P10. New appellate layer (GSTAT): a new portal and unfamiliar procedures under deadline pressure
- **Who:** Firms doing litigation and appeals.
- **When:** Episodic. 2026 deadline crunch.
- **Distinct sources:** 1 fetched (Karnataka CA Association via Taxscan), plus snippets of a Malad Chamber representation.

Evidence:
- Taxscan, 24 Jun 2026. Speaker: CA association.
  - Taxpayers and professionals "are still familiarising the procedures"
  - The association asks that "Suitable Circulars, Instructions, Frequently Asked Questions and Common Defects noted by Registry b e issued" (sic).
  - It seeks a three-month extension.
  - https://www.taxscan.in/top-stories/ca-association-seeks-month-extension-for-gstat-appeals-flags-portal-glitches-and-procedural-issues-1448145

### P11. GSTR-9 got harder because Table 8A now depends on IMS actions (thin evidence)
- **Who:** Firms filing annual returns.
- **When:** Seasonal, Oct–Dec.
- **Distinct sources:** 1 fetched (the Taxscan Jan 2025 glitch report on GSTR-9 error reports), plus snippets (Business Today, CAclubindia "Key changes in GSTR-9 for FY 2024-25").
- **Evidence [snippet]:** Only records accepted or deemed accepted in IMS populate Table 8A. Table 8A now "requir[es] deeper reconciliation with Table 6B". The new Table 6A1 covers prior-year ITC.

---

## 4. Willingness-to-pay and tool-spend signals

Thin. No source in this channel states what a CA firm pays for GST software.
- **₹1.5 lakh a year per MSME** extra compliance cost from IMS [source: India SME Forum president, 1 Apr 2025, no method given]. A [snippet] reprint says this pushes small entities "to rely on expensive third-party GSPs".
- **TAXO/CNBC-TV18:** compliance reportedly needs "a qualified CA, basic IT infrastructure, and a 24-hour internet connection" (fetch-tool paraphrase). Clients on manual bills or basic software face extra cost because their invoices don't match the GSTN format.
- **Cost of capital:** a business owner borrows at 9–12% to bridge refund gaps [source: Business Today]. A faster or cleaner refund file has a direct ₹ value to the client.
- **Interest exposure** from a single wrong IMS rejection is small per document (about ₹275 on ₹18,000 for a month [source: BCAS]), but it repeats across documents and months [estimate: scales with volume].
- **Staff time:** about 2.8 FTE for 30 clients on monthly ITC reconciliation [computed from a non-CA author's assumption of 2 h per step; treat as an estimate, not evidence].
- **Revealed preference of CA bodies:** when stressed, they ask the government for **extensions, relief, legal clarity and correction windows**, not for software. Every representation read (KSCAA ×2, BCAS ×2, MCTC, KCAA, ICAI) asks for rule or portal changes.

---

## 5. Surprises

1. **The biggest change is still ahead.** The GST Council (8 Oct 2026) recommended that from the **April 2027 return period** GSTR-3B liability and ITC become fully derived from GSTR-1/1A/IFF, IMS, ECRS, the RCM statement, PMT-04 and PMT-10. The regulator says this is because taxpayers keep editing 3B by hand. All correction work moves upstream. BCAS and ICAI both filed detailed objections in Nov 2026. Opening balances in ECRS/RCM before April 2027 are a named risk.
2. **Practitioners complain about irreversibility, not effort.** The strongest language in the representations is about having "no route", "no remedy", "no recourse", and liability "without express legal sanction". Hours spent come second.
3. **Small clients get hit by rules built for large ones.** The B2B HSN validation blocked B2C-only filers. KSCAA asked for IMS to be optional for SMEs.
4. **Forum advice contradicts itself.** On e-invoice backdating and on Table 4 editability, "experts" on CAclubindia give opposite answers within months of each other. Many of these "experts" are not CAs, and one reply carried product promotion. Practitioners lack an authoritative, current answer for each rule.
5. **Calendar shocks recur.** Diwali, Mumbai floods and the April 2026 outage all produced extension requests. Each 20th has about 6 working days after GSTR-2B to absorb them.
6. **Credit notes are the sharpest edge of IMS.** Rejecting a credit note puts liability back on the supplier with interest. Rejecting both invoice and credit note can mean "paying tax twice". GSTN kept patching this (a pending option for credit notes from Oct 2025).

---

## 6. Gaps and limits

- **No Reddit** (blocked to the tool). **No YouTube comments, no LinkedIn posts** (the search surfaced only profile pages). **No Hindi-language pages** (both Hinglish queries returned English pages; the Devanagari query never ran because of the search budget).
- **Few named practising CAs speaking in their own words.** Most practitioner voice here is institutional (KSCAA, BCAS, MCTC, KCAA, ICAI). News pieces often say "CAs said" without names. Taxscan quotes sit behind a paywall.
- **No measured time per task** from a practising CA in this channel. The only hours figure comes from a non-CA author's assumption.
- **No tool-spend data** from CA firms.
- **Not fetched** (budget or blocked): Business Standard on FMCG distributor credit blockage and on the 2-month credit-note window (403); the ThePrint ISF release (used PR Newswire instead); the CAalley GSTR-9 Table 8A article (410); the GSTAT backlog and ECRS opening-balance queries.
- **Dates of some rules differ between sources**, e.g. the start of the 3-year bar, Table 3.2 locking, and the Table 12 phase. Check them against the GSTN advisories before using.
- **Next steps:**
  - Read the BCAS Oct 2025 letter and the ICAI 19-page submission in full.
  - Search CAclubindia forums for ECRS opening-balance threads ahead of April 2027.
  - Run Hindi queries once the search budget refills.
