# 30 — Software users: what CAs say about the tools they use

Team: Software users. Channel: what practising CAs, their staff and GST practitioners say about Tally Prime, Clear GST, Gen GST (SAG Infotech), Express GST (KDK), Busy, Marg, Zoho Books, Suvit, Vyapar, Excel utilities and the government offline tool.
Research date: 2026-12-16. This file studies CAs and their work. It does not review any startup.

---

## 1. Method

**Queries run:** 35 attempted, 31 returned results. 2 were blocked because reddit.com refuses the search agent. 2 were blocked because the shared web-search budget ran out (one of them was the second Hindi/Hinglish query).

Query themes covered:
- Tool reviews: Clear GST, Gen GST, Tally Prime (G2 / Capterra / SoftwareSuggest / Techjockey), Busy, Marg, Zoho Books, Vyapar, Suvit, KDK Express GST
- Forum threads: CAclubindia "best software", offline tool errors, 2B utility threads, document collection, GSTR-1 amendments, GSTR-9C upload
- GST changes: IMS bulk actions and credit notes, Table 12 HSN B2B/B2C split, GSTR-1 vs e-invoice vs GSTR-1A, GSTR-3B vs trial balance
- Prices: Tally TSS renewal, ICAI member software discounts, "unlimited clients" packs
- Practice side: practice-management software, notice-management tools, bulk 2B download / captcha
- Hindi/Hinglish: "GST return software kaun sa best hai CA ke liye reconciliation Tally" (only vendor blogs came back)

**Sources read in full (WebFetch succeeded): 31.**
- CAclubindia threads (10)
- TaxGuru articles (4)
- ICAI AI use-case pages written by CAs (6)
- ICAI CA Journal (1)
- Review sites (5): SoftwareSuggest ×2, Techjockey ×2, SourceForge ×1
- Zoho community (1)
- Taxscan (1)
- Vendor or price pages (3): ICAI member-benefit page, Google Workspace listing, ClearTax pack page

**Used as [snippet] only** (the page was blocked but the search result carried the text): G2 Gen GST, Capterra Clear GST, Capterra Busy, Capterra Marg, G2/Capterra TallyPrime summary, Tally TSS renewal page.

**What failed or was blocked**
- Reddit (r/CAIndia, r/IndiaTax): the domain is not reachable by this agent. This is the biggest gap.
- Capterra (.com and .in), G2 and the IJRPR paper returned HTTP 403. Where I use their content it is search-snippet text, marked [snippet].
- Google Play and the Chrome Web Store returned no review text, so there is no app-store evidence.
- I did not search YouTube comments or LinkedIn posts, because the search budget ran out.

**Source-quality warnings**
- **ICAI AI use-case pages** (ai.icai.org) are written by practising CAs who built a tool. They are real CA voices on the pain, but each author is also showing off a solution. That biases them towards "this is a big problem".
- **CAclubindia (2025–2026)** carries many promotional replies: "Rushabh / Jir AI", "Tax Garden", and founders running surveys. I quote only the original posters and the non-promotional parts of replies, and I flag the promoters.
- **Review sites** (Techjockey, SourceForge) show bursts of 5-star reviews with "no cons" dated within days of each other (Dec 2024 – Feb 2025). They look solicited. I give weight to the cons only.
- **Vendor pages** are tagged [vendor claim] and are never counted as evidence of pain.

---

## 2. Pain list (ranked by distinct independent sources)

### P1. Monthly purchase register vs GSTR-2B (ITC) matching is still Excel/VLOOKUP work, and tools break on messy client data
- **Who:** small and mid CA practices doing monthly GST for many SME clients; articled assistants and staff do the matching.
- **When:** monthly, before GSTR-3B (by the 20th). Annual re-run for GSTR-9 Table 8 (Nov–Dec).
- **Cost:**
  - Time: "8–10 hours every month per company" [source: ICAI 217]; "45 minutes but may take up to 2 or 3 hours" per client [source: ICAI 72].
  - Risk: wrong ITC claims and notices.
  - Economic: thorough reconciliation is skipped for low-fee clients.
- **Distinct sources: 9.**

Evidence:

| URL | Date | Speaker | Quote |
|---|---|---|---|
| https://ai.icai.org/usecases_details.php?id=217 | undated (likely 2026) | practising CA (tool builder) | "consumes 8–10 hours every month per company"; "VLOOKUPs and pivot tables dominate the workflow."; "One slip, and the ITC claim is wrong." |
| https://ai.icai.org/usecases_details.php?id=72 | undated | practising CA (tool builder) | "Traditional ITC reconciliation methods require not less than 45 minutes but may take up to 2 or 3 hours"; "often resulting in partial reconciliations or completely skipped procedures for lower-fee clients"; "These inconsistencies cause standard reconciliation tools to fail" |
| https://ai.icai.org/usecases_details.php?id=152 | undated | practising CA (tool builder) | "GSTR-2B reconciliation has become a critical yet time-consuming task for every practicing Chartered Accountant and business."; "The data is messy, with inconsistent column names and typos in invoice numbers." |
| https://ai.icai.org/usecases_details.php?id=78 | undated | practising CA (tool builder) | "Reconciliation of GSTR-2A, GSTR-2B, and the purchase register is traditionally a manual, time-consuming, and error-prone" |
| https://www.caclubindia.com/forum/free-gstr-2b-books-invoice-wise-reconciliation-utility-612741.asp | 2025-05-18 | CA Final student (built a utility) | "The problem I faced was that the invoice number in purchase register was not always entered in the full format"; "There was always some mistake or only 2-3 digits were written." |
| https://taxguru.in/goods-and-service-tax/gstr-2b-books-reconciliation-free-excel-based-automation-tool.html | 2026-07-30 | contributor (graduate, Siliguri) | describes VLOOKUP matching as "time-consuming, error-prone", hardest when "the data runs into hundreds or thousands of rows." |
| https://www.sourceforge.net/software/product/Express-GST | 2025-02-19 / 2025-02-08 | Partner (user); Chartered Accountant (user) | "ITC Reconciliation is still not up to the mark." (Partner, 3/5); "Improvement relating to ITC reconciliation and output tax reconciliation can be done." (CA, 3/5) |
| https://www.techjockey.com/reviews/express-gst | 2025-01-11 | user (Gajendra) | "Vendor Reconcile data with claim and not claim details should be required in a easy form." |
| https://www.caclubindia.com/forum/quick-survey-gstr-2b-reconciliation-pain-points-for-cas-accountants-2-mins--614669.asp | 2025-12-30 | would-be tool founder (not a CA voice) | "Excel-based GSTR-2B vs. Purchase Register matching takes 5-20 hours monthly" |

The last row is the founder's survey premise, not a CA's testimony. I count it as a signal that others are chasing this pain, not as evidence of the hours.

Numbers:
- 8–10 h/month/company × 12 months = 96–120 h/year per client company [computed, from the ICAI 217 claim].
- For a practice with 30 GST clients, ICAI 72's 0.75–3 h/client/month gives 22.5–90 staff-hours a month [computed; the client count of 30 is an assumption, not sourced].

### P2. The government offline utility and JSON upload fail silently or hang, often for months and across versions
- **Who:** every GST practice that uses the free GSTN offline tool for GSTR-1 (HSN table) and GSTR-9/9C. Students, staff and CAs post the errors.
- **When:**
  - Monthly for GSTR-1 (by the 11th).
  - Seasonal and worst in Oct–Dec for GSTR-9/9C (FY 2025-26 due 31 Dec 2026).
  - Spikes after format changes, such as the Table 12 HSN B2B/B2C split from May 2025.
- **Cost:**
  - Hours lost debugging.
  - Risk of a "silent mismatch" between reviewed workings and the filed return.
  - Missed deadlines.
- **Distinct sources: 6.**

Evidence:

| URL | Date | Speaker | Quote |
|---|---|---|---|
| https://taxguru.in/goods-and-service-tax/technical-glitch-gstr-9-9c-filing-2024-25.html | 2025-12-05 | practising CA, Pune | "Many taxpayers are facing unexpected JSON rejection errors while uploading GSTR-9 through the offline utility"; "This creates a dangerous silent mismatch between your reviewed workings and the return"; "Sharing them so others don't lose hours debugging a return that is already correct." Reader comment (2025-12-16): "Was struggling for long before i reached this article." |
| https://www.caclubindia.com/forum/issue-with-gstr-1-excel-file-validation-in-gst-offline-tool-8211-continuous-buffering-612861.asp | 2025-06-04 | user (role not stated) | "Everytime I click on "Validate" , the screen gets stuck on buffering". He reported the problem lasting 4–5 months. |
| https://www.caclubindia.com/forum/gst-utility-3-2-3-json-not-generating-614623.asp | 2025-12-22 → 2026-11-06 | students, admin staff, consultant | Infinite loading on "GENERATE FILE" in v3.2.3 and v3.2.4. Same issue reported 2026-01-09, 2026-07-11 ("after about 15 minutes of generating") and 2026-11-06 (still stuck after cache clear and reinstall). One poster was not comfortable uploading data to a third-party Excel-to-CSV site. |
| https://www.caclubindia.com/forum/gst-file-not-created-616129.asp | 2026-10-06 | user | "GST not created in offline. all items are entered . is there any defect in GST portal" |
| https://www.caclubindia.com/forum/gst-offline-tool-3-1-7-601041.asp | 2023-07-12 (reply 2025-08-14) | user | Upload rejected: "File couldnot be uploaded please dowload the latest version of offline tool to generate the json file" |
| https://www.caclubindia.com/experts/gstr-9c-filing--2963389.asp | 2026-10-23 | practising CA, Vapi | "FILLED UP ALL DETAILS & UPLOADED SEVERAL TIMES JSON FILE"; follow-up on 2026-10-26: "the error download button is not yet activated for the present one & earlier one." |

### P3. Sales-side reconciliation (books vs GSTR-1 vs e-invoice vs GSTR-3B) has weak tool support, and amendments across periods make it "impossible"
- **Who:** CAs handling e-invoicing clients and scrutiny; anyone answering a GSTR-1 vs 3B mismatch.
- **When:** monthly (GSTR-1/1A before 3B), annually (GSTR-9 Tables 4–5), and episodically when a notice arrives.
- **Cost:** notice risk; manual working papers; interest on late-reported invoices.
- **Distinct sources: 5.**

Evidence:

| URL | Date | Speaker | Quote |
|---|---|---|---|
| https://caclubindia.com/forum/amendments-to-gstr-1-gateway-to-litigation--572740.asp | 2021-04-01 (reply 2025-08-14) | "Virtual CA" (member); finance/compliance consultant | "without period-by-period segregation of GSTR-1 results, comparisons with GSTR-3B or even liability as per books are impossible." Reply: "Tax officers compare line-by-line GSTR-1 data with aggregate GSTR-3B data, which is fundamentally flawed." |
| https://www.sourceforge.net/software/product/Express-GST | 2025-02-03 | GST practitioner (user) | "No Tally import for sales, no matching of sales where there are einvoices" |
| https://www.taxscan.in/top-stories/auditing-under-gst-top-5-reconciliation-nightmares-and-how-to-solve-them-1448499 | 2026-07-03 | journalist | Nightmare #1 is the GSTR-1 vs GSTR-3B mismatch: "taxpayers regularly make amendments in invoices in GSTR-1" without updating 3B. |
| https://help.zoho.com/portal/en/community/topic/gst-returns-india | undated | user (GSP and accounting software developer) | "There is an Issue with the Debit Notes not showing up in GSTR 1 ???" |
| https://www.caclubindia.com/experts/query-on-mismatch-of-sales-invoice-in-gstr-1-2955914.asp | 2025-11-03 | querist | Asks how to report a missed July 2025 invoice in October 2025 GSTR-1 and "how to calculate that interest?" |

### P4. IMS (Invoice Management System) at portal scale: invoice-by-invoice action, credit-note traps, and third-party tools bring cost and data risk
- **Who:** CAs and SME clients with more than ~500 inward invoices a month; anyone dealing with supplier credit notes.
- **When:** monthly, before GSTR-2B generation on the 14th; credit-note "pending" lasts only one return period.
- **Cost:**
  - Staff time spent searching individual invoices.
  - Double ITC reversal or a misrepresented trail on credit notes.
  - The extra "cost, effort, and data security risk" of third-party tools.
- **Distinct sources: 2 user/association voices.** Plus 1 [snippet] review that praises a vendor's IMS dashboard.

Evidence:

| URL | Date | Speaker | Quote |
|---|---|---|---|
| https://taxguru.in/goods-and-service-tax/representation-issues-faced-gst-payers-respect-ims.html | 2025-06-28 (published 2025-07-29) | CA association (Karnataka State Chartered Accountants Association) to CBIC | "Taxpayers with more than 500 invoices are unable to view a complete list on the portal"; "action (accept/reject/hold) can be taken only by searching for individual invoices"; third-party tools bring "increasing cost, effort, and data security risk"; on credit notes: "Accept and reverse the original input tax credit again (double reversal)" |
| https://taxguru.in/?p=1107251 | 2026-11-30 | CS/advocate (also founder of a firm) | "What you get in GSTR-3B depends on what you do in IMS."; "Silence counts as a decision."; "Credit notes need an owner inside your monthly routine." |
| https://www.g2.com/products/gen-gst-software/reviews [snippet] | undated | Gen GST reviewer | Lists "IMS Dashboard" among the likes. Shows demand for IMS handling inside filing software. |

### P5. Multi-client portal access: captcha, bulk download and sync still eat time
- **Who:** practices filing for dozens to hundreds of GSTINs.
- **When:** monthly, around the 11th–20th; annually when pulling a full year of 2A/2B for GSTR-9.
- **Cost:** repetitive login and download time (no figure found).
- **Distinct sources: 3.**

Evidence:

| URL | Date | Speaker | Quote |
|---|---|---|---|
| https://www.techjockey.com/reviews/express-gst | 2024-12-18; 2025-01-31 | data analyst user; user | "The Captcha filling process should be improved"; "Bulk sync is required" |
| https://www.sourceforge.net/software/product/Express-GST | 2025-02-03; 2022-12-10 | GST practitioner; user | no "facility for quick downloading of 2A from GST portal" (part of the practitioner's cons); "Bulk download of pdf & exel for all reports like" |
| https://www.g2.com/products/gen-gst-software/reviews [snippet] | undated | Gen GST reviewer | wants "real time connectivity with gst portal" |

### P6. Client documents arrive on WhatsApp and email, and collecting them takes a large share of the month
- **Who:** all practices doing bookkeeping and GST for SMEs.
- **When:** monthly, in the run-up to GSTR-1 and 3B; worst with late or undisciplined clients.
- **Cost:** "30–40% of total effort" [source: one consultant's estimate, not measured]; follow-ups and file renaming.
- **Distinct sources: 3.**

Evidence:

| URL | Date | Speaker | Quote |
|---|---|---|---|
| https://www.caclubindia.com/forum/how-do-you-collect-documents-invoices-from-clients-every-month--615026.asp | 2026-03-26 | finance/compliance consultant (reply) | document collection can take 30–40% of total effort (summary of the reply). Firms start with WhatsApp and email. Success depends more on client discipline than on tools. |
| https://ai.icai.org/usecases_details.php?id=276 | undated | practising CA (tool builder) | "Reduces dependency on spreadsheets, WhatsApp groups, and scattered communication." |
| https://cajournal.icai.org/article-details/the-power-of-automation-smart-applications-smarter-firms | April 2026 | CA (ICAI member), CA Journal | "heavily reliant on emails, physical files, and fragmented tools"; "scattered messages and verbal updates disappear" |

### P7. Running the office: deadlines, staff exits and unbilled work live in spreadsheets and WhatsApp
- **Who:** firm owners and partners.
- **When:** continuous, with peaks at statutory due dates.
- **Cost:** missed deadlines, work lost when staff leave, "revenue leakage" from unbilled services.
- **Distinct sources: 2. Weak:** both are CA-authored tool pitches.

Evidence:

| URL | Date | Speaker | Quote |
|---|---|---|---|
| https://ai.icai.org/usecases_details.php?id=276 | undated | practising CA (tool builder) | aims for "seamless business continuity without any work falling through the gaps" when an employee leaves; aims to "reduce revenue leakage" by separating billed from yet-to-be-billed services |
| https://cajournal.icai.org/article-details/the-power-of-automation-smart-applications-smarter-firms | April 2026 | CA | "Managing scattered communication, large volumes of data, stringent compliance timelines" |

### P8. Vendor support is slow or absent, and AMC/renewal prices rise
- **Who:** users of desktop GST and accounting software (Gen GST, Express GST, Marg, Busy).
- **When:** episodic, and worst at filing deadlines when support is most needed.
- **Cost:** stuck filings; AMC increases.
- **Distinct sources: 5.** Three are [snippet].

Evidence:

| URL | Date | Speaker | Quote |
|---|---|---|---|
| https://www.softwaresuggest.com/gen-gst/reviews | 2022-02-21 | user | "NOT WORKING PROPERLY AND NOT SUPPORTED"; "I used it every day but kept encountering new problems, so kindly find another software." |
| https://www.techjockey.com/reviews/express-gst | 2025-01-13; 2025-02-19 | accountant; user | "CUSTOMER SUPPORT IS NOT GOOD"; "Support Service rings and lare response not good need to improve support need immediate support to reduce waiting time" |
| https://www.sourceforge.net/software/product/Express-GST | 2025-01-11 | GST consultancy user | "Sometimes late evening calls are not picked by your team." |
| https://www.capterra.com/p/151832/Erp-Software-9/reviews/?page=2 [snippet] | undated | Marg user | "I PURCHASE MARG 10 YEARS BEFORE THEN OUR AMC IS RS 2500/- .BUT NOW THEY CHARGING RS 5500/-+GST" |
| https://www.g2.com/products/gen-gst-software/reviews [snippet] | undated | Gen GST user | "support teams take too much turnaround time" |

### P9. Tally (the default books system) is desktop-bound: no native cloud, slow on large data, no automatic backup, and costly for small users
- **Who:** mostly accountants and business users. These reviews are not clearly CA-firm voices. For CAs this shows up as needing client data shipped to them.
- **When:** continuous.
- **Cost:** remote work friction; data-loss risk; licence and renewal cost.
- **Distinct sources: 3.** One is [snippet].

Evidence:

| URL | Date | Speaker | Quote |
|---|---|---|---|
| https://www.softwaresuggest.com/tallyprime/reviews | 2025-12-12; 2026-04-03; 2026-07-20 | system analyst; operations head; CEO | "No cloud access; data needs to be stored locally" / "Cost is slightly high for small businesses"; "its limited cloud capability, as it still relies heavily on desktop usage"; "Outdated UI, weak mobile access, and poor collaboration" |
| https://www.techjockey.com/reviews/tally-erp-9 | 2021-01-04; 2023-08-08; 2023-04-19 | user; CFO; accountant | "Automatic backup option needed as files are gets lost if system gets corrupted"; "Often it becomes a big task to download reports and vouchers when the data is in excess."; "PRICE IS HIGH" |
| G2/Capterra TallyPrime review summary [snippet] | undated | reviewers | One reviewer says the 3.0 update produced mismatches between GSTR-3B and the trial balance; another says multi-GSTIN setups lack basic features. **Not verified at source**: pages returned 403. |

### P10. Getting data into GST tools is clumsy: re-uploads, templates and quarterly filers
- **Who:** staff loading client data into reconciliation and filing tools.
- **When:** monthly.
- **Cost:** repeat uploads and template rework (no figure).
- **Distinct sources: 4.** One is [snippet].

Evidence:

| URL | Date | Speaker | Quote |
|---|---|---|---|
| https://www.techjockey.com/reviews/express-gst | 2025-02-08; 2025-01-10 | accountant; Chartered Accountant | "every time we upload the data, we want to remove the old data, after that, it is only possible to upload the new data."; "Some time Issue in Syncing data (Vendor Name)" |
| https://help.zoho.com/portal/en/community/topic/gst-returns-india | undated | user | "the GSTR 2 reconciliation has to be closed monthly to do the next month" (a problem for quarterly filers); "Have been requesting that the documents issued section should be filled automatically." |
| https://www.capterra.com/p/265637/ClearTax-GST/reviews/ [snippet] | undated | Clear GST reviewers | One reviewer cites a missing client-verification feature; another flags the upload template format as a drawback. |
| https://www.caclubindia.com/forum/gst-utility-3-2-3-json-not-generating-614623.asp | 2025-12-22 | student | Duplicate-HSN error when the same HSN appears at different GST rates (a template constraint). |

### P11. Reconciliation output is noise: a ₹2 round-off looks the same as a ₹50,000 mismatch, and nothing is remembered month to month
- **Who:** the reviewing CA or partner who must sign off.
- **When:** monthly.
- **Cost:** review time spent on trivia; ITC silently lost.
- **Distinct sources: 1. Only one source;** treat it as a hypothesis.

Evidence:

| URL | Date | Speaker | Quote |
|---|---|---|---|
| https://ai.icai.org/usecases_details.php?id=217 | undated | practising CA (tool builder) | "A ₹2 round-off difference is flagged with the same visual weight as a ₹50,000 tax mismatch"; "No memory between months. Every month's reconciliation starts from zero."; "reviewers waste time triaging trivia before they get to real problems." |

A promotional CAclubindia reply (Rushabh, 2026-11-13, thread 614669) argues that "safe/risky/blocked" should stay configurable. That is a vendor voice and is not counted.

### P12. Wariness about uploading client data to third-party tools
- **Who:** CAs and staff handling client GSTIN and invoice data.
- **When:** whenever a new tool or website is tried.
- **Cost:** CAs stay on manual or desktop tools, or the free government utility, even when it fails.
- **Distinct sources: 2.**

Evidence:

| URL | Date | Speaker | Quote |
|---|---|---|---|
| https://taxguru.in/goods-and-service-tax/representation-issues-faced-gst-payers-respect-ims.html | 2025-06-28 | CA association | third-party tools bring "increasing cost, effort, and data security risk" |
| https://www.caclubindia.com/forum/gst-utility-3-2-3-json-not-generating-614623.asp | 2026-07-11 | student | not comfortable uploading data to a third-party Excel-to-CSV website (paraphrase of the post) |

---

## 3. Willingness-to-pay and tool-spend signals

**Real prices users pay or mention**
- **Gen GST (SAG Infotech), ICAI member price** for 2 years, 3 logins [source: https://bs.icai.org/saginfotech-2/, undated]:
  - Online GST E-Filing ₹7,000 (MRP ₹14,000)
  - All in One GST ₹10,000 (MRP ₹20,000)
  - That works out to ₹3,500–5,000 a year [computed].
- **Gen GST** "Starting Price: ₹7,000.00" on Capterra [snippet].
- **Tally TSS renewal:** Silver ₹4,500 a year and Gold ₹13,500 a year, plus 18% GST [source: tallysolutions.com/renew-tss, snippet; vendor list price]. Including GST that is ₹5,310 and ₹15,930 [computed].
- **Marg AMC** rose from ₹2,500 to ₹5,500 plus GST, per a user [snippet, Capterra]. That is a 120% rise [computed: (5,500−2,500)/2,500].
- **Google Sheets GSTR-2B reconciler:** free up to 200 invoices a month; Pro unlimited at ₹999 a year [vendor listing, https://workspace.google.com/marketplace/app/gstr2b_reconciler/1005859264831]. It has zero reviews, so this is the price point a tiny tool is testing, not proof of demand.
- **ClearTax "GST for CA and Experts" pack:** "1 Year, Unlimited GSTIN and 3000 Invoices / Year / GSTIN with 5 Users" listed at $1,000 [vendor claim, https://cleartax.in/services/gst_for_ca_and_experts_pack_unlimitedGSTIN/p]. That is roughly ₹85,000 [estimate: at about ₹85/USD; the page shows no INR price].
- **Suvit:** "Unlimited Plan ₹7,000 a year (list ₹14,000)" per a competitor's comparison page [vendor claim, snippet]; Techjockey lists "Starting at ₹10,000" [snippet].
- **Speqta** (ICAI discount): Gold, up to 100 GSTINs, ₹2,250 [snippet; the flyer has typos].

**Price attitudes in user voice**
- "Expensive Premium Plans: Higher-tier versions of the software may have a hefty price tag" (tax advocate, Express GST, 2025-02-25, SourceForge).
- "Good value for the price being paid." (GST practitioner, Express GST, 2025-02-03, SourceForge).
- "PRICE IS HIGH" (accountant, Tally, Techjockey, 2023-04-19).
- "The process of getting the license renewed every year may not be a feasible option for small businesses." (Tally user, Techjockey, 2020-10-11).

**Implied willingness to pay**
- Free tools get eager demand. Commenters on a free TaxGuru Excel utility posted "PLEASE SHARE THE TOOL" (2026-08-17) and "Cant find the tool" (2026-08-28). Demand for free reconciliation is visible; demand at a price is not.
- CAs build their own tools: at least 6 CA-authored reconciliation or practice tools are on the ICAI AI use-case portal. That points to DIY rather than buying, and to dissatisfaction with what is on the market.
- A would-be founder's survey framed prices at "₹499-1499 tiers" [source: thread 614669]. This is the founder's hypothesis; no CA response is visible.

**Price band** [estimate]: what small and mid practices visibly pay for GST filing and reconciliation software sits at about ₹3,500–16,000 a year per firm, on top of Tally. The reasoning: the ICAI member Gen GST price, Tally TSS, and the Suvit/Express GST bands above. Only the enterprise-style Clear pack is far above that band.

---

## 4. Surprises

1. **The government's own free offline tool is the most-complained-about "software" in user voice.** The same "Generate File" hang ran from v3.2.3 (Dec 2025) through v3.2.4 (Nov 2026), with no fix in the thread. A practising CA documented a **silent** failure: GSTR-9 Column H values do not reach the portal, with no error. The fear is not only effort; it is that what was reviewed differs from what was filed.
2. **Several would-be founders are surveying the same GSTR-2B pain on CAclubindia,** and a promotional bot-like account replies to almost every 2025–2026 thread. The forum is crowded with vendor research, and CAs may be tiring of it. One survey drew a reply attacking its anonymity rather than answering it.
3. **CAs skip reconciliation for low-fee clients** (ICAI 72). The binding constraint is fee economics, not technology: work that cannot be billed does not get done.
4. **Tally complaints are about cloud, remote access, backup and price, not about GST features.** GST gripes about Tally appear only in unverified snippets.
5. **A CA association itself names "data security risk" from third-party tools** in a formal representation to CBIC. Trust is a buying criterion, not an afterthought.
6. **Ratings say little.** Many GST tools show 4–5 stars with "no cons", in bursts dated within days of each other. The 3-star reviews from a Partner and a CA (Express GST) both point at ITC and output reconciliation quality, which is the core job.
7. **Review sites carry almost no notice-management user voice.** Notice tools appear only on vendor pages, so whether CAs feel tool pain there could not be tested in this channel.

---

## 5. Gaps and what to do next

- **Reddit (r/CAIndia) could not be reached.** It is probably the most candid channel for staff and articled assistants. A human should read it directly.
- **No Play Store, Chrome Web Store, Capterra or G2 full text.** Anything marked [snippet] needs to be checked at source before it is quoted externally.
- **YouTube comments and LinkedIn posts were not searched** (the search budget ran out). They are likely the best places for Hindi/Hinglish voice. The single Hinglish query returned only vendor blogs.
- **The hour figures are thin.** "8–10 h/month/company" and "45 min–3 h/client" each come from one CA tool-builder. "30–40% of effort" for document collection is one consultant's estimate. None is measured. Ask CAs directly: "Last month, how many staff-hours went into 2B matching for your biggest client?"
- **Notice-reply tooling:** this channel found no user-voice evidence of what tool CAs use for notices or what hurts there. It needs the forum/notice team's channel.
- **City and size split:** almost no source states firm size or city (two exceptions: a CA in Pune and a CA in Vapi). Pains cannot yet be split by small vs large firm.
- **ICAI use-case pages carry no dates.** I treated them as 2025–2026 from context; that is an estimate.
