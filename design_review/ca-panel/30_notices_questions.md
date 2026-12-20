# 30 Notices critic: round a) questions

Role: young CA in GST notices, litigation and advisory. Written 2026-12-16. Reads: `00_subject.md`, `01_register.md`, the baseline files, and a read-only look at the code (no code run).

**SIMULATION WARNING.** I am a simulated persona, not a real CA. Every "I would", "CAs want" or "my friends would" below is a hypothesis to test in a real interview. None of it is customer evidence. The only customer evidence is one interview (CA1).

**Tags.** [measured] = measured facts given to the panel. [verified] = checked on the web, URL given. [computed] = arithmetic shown. [estimate] = a labelled guess. [claim] = from the subject or baseline, not verified. [code-read] = seen in the repo source, not run.

**Who I am (persona).** I qualified a few years ago. Most of my work is ASMT-10 scrutiny replies, DRC-01A and DRC-01 replies, first appeals, and now GSTAT. I have few filing clients of my own. Most of my matters come from other practising CAs who send me their client when a notice lands. I make short videos and posts for other CAs, so I get pitched by tools all the time. I talk to a lot of filing CAs. That is my whole value to the owner: I am a referral hub, not a big buyer.

---

## 0. Facts I checked for this area

| # | Fact | Tag | Source | Why it matters here |
|---|---|---|---|---|
| N1 | FY 2023-24 is still under Section 73/74. Section 74A applies from FY 2024-25. Under Section 73(10) the order is due within 3 years of the annual return due date, and under 73(2) the SCN must come at least 3 months before that | [verified] | https://cleartax.in/s/gst-demand ; https://cleartax.in/s/section-73-of-cgst-act (search summaries, not full text read) | Sets the notice season for FY 2023-24 |
| N2 | The GSTR-9 due date for FY 2023-24 was 31 Dec 2024 | [verified] | https://5paisa.com/news/gst-annual-return-gstr-9-filing-deadline-december-31-2024 ; https://taxguru.in/goods-and-service-tax/compliances-gstr-9-9c-fy-2023-24.html | Input to N3 |
| N3 | FY 2023-24 order deadline = 31 Dec 2024 + 3 years = 31 Dec 2027. SCN deadline = 3 months earlier = about 30 Sep 2027 | [computed] from N1, N2; no extension notification checked | | FY 2023-24 notices should keep landing through most of 2027. The scenario is not a one-off; it is a season |
| N4 | ASMT-10 reply is in ASMT-11 within 30 days, extendable by up to 15 days on request. Common triggers: GSTR-1 vs 3B liability, and 3B ITC higher than 2A/2B | [verified] secondary sources | https://taxguru.in/goods-and-service-tax/gst-asmt-10-notice-discrepancies-gst-returns.html ; https://cleartax.in/s/gst-scrutiny-notice-reply | The 2B vs 3B gap is a standard notice trigger |
| N5 | DRC-01A (Rule 142(1A)) is a pre-SCN intimation: pay through DRC-03 or reply in Part B. Whether it is mandatory is disputed: the rule says "may", and an Allahabad HC ruling reported June 2026 read it with Section 74(5) as mandatory. I found no fixed reply period in the rule; the period is whatever the intimation states | [verified] partly | https://www.lkslaw.com/insights/news/intimation-under-form-drc-01-a-is-mandatory-notwithstanding-use-of-word-may-in-rule-142-1-a ; https://www.taxtmi.com/article/detailed?id=16711 | The scenario's "30 days" is taken from the intimation as given [claim] |
| N6 | DRC-01C (Rule 88D, Notification 38/2023): the portal compares 2B ITC with 3B ITC each period and sends an intimation above a threshold. The reply window is 7 days. One guide gives the threshold as more than 20% and more than Rs 25 lakh; GSTN calls it configurable | [verified] threshold is from a secondary source only | https://cleartax.in/s/rule-88d-cgst-itc-mismatch-gstr-2b-vs-gstr-3b ; https://computaxonline.com/blog/post/2026/11/16/gst-drc-01c-notice-itc-mismatch-guide | A filing-time 2B vs 3B gap becomes a notice within days, not years, once it crosses the threshold |
| N7 | Section 16(4): ITC for a year can be taken until 30 Nov of the next year, or the annual return if earlier (Finance Act 2022, in force 1 Oct 2022) | [verified] | https://www.pib.gov.in/PressReleasePage.aspx?PRID=1865179 ; https://taxmann.com/post/blog/opinion-analysis-of-amendment-in-section-164-of-the-cgst-act-2017 | For FY 2023-24, a supplier's late filing up to about Nov 2024 is a timing difference. Explaining it needs 2B for FY 2023-24 plus the following months |
| N8 | Circular 183/15/2022 (bona fide 2A vs 3B differences) covers FY 2017-18 and 2018-19 only. Circular 193/05/2023 covers later Rule 36(4) windows | [verified] | https://cbic-gst.gov.in/pdf/circular-183.pdf ; https://www.gstcouncil.gov.in/sites/default/files/2024-06/circular-cgst-193.pdf | For FY 2023-24 there is no circular to lean on. The reply rests on data (reconciliation), not on a circular. That makes the data work the larger share |
| N9 | GSTAT backlog appeals: filing windows opened from 31 Oct 2025 with a 30 Jun 2026 final date, extended to 31 Jul 2026. Reports cite a backlog of over 4.8 lakh appeals. A relaxed scrutiny framework runs to 31 Dec 2026 | [verified] | https://www.business-standard.com/economy/news/gstat-e-filing-appeals-staggered-schedule-deadlines-2026-125092500648_1.html ; https://www.scconline.com/blog/post/2026/06/30/government-extends-deadline-for-filing-gstat-appeals-to-31-july-2026-by-ministry-finance/ ; https://taxguru.in/goods-and-service-tax/gstat-bar-seeks-extension-gst-appeal-deadline-31-december-2026.html | Litigation CAs had a heavy 2026. Their attention is on the tribunal, not on filing tools |
| N10 | Notice-reply drafting tools already exist and target CAs: NoticeAI (listed on the ICAI AI portal), TaxTMI AI Drafter, GST Reply AI (says it covers 12 notice types including ASMT-10 and DRC-01), ClearTax notice tracker (enterprise), Enterslice, Corpbiz | [verified] the listings exist; their quality and prices are not verified | https://ai.icai.org/usecases_details.php?id=320 ; https://www.taxtmi.com/ai/draft/overview ; https://www.g2.com/sellers/gst-reply-ai ; https://cleartax.in/s/gst-notice-management-at-scale ; https://enterslice.com/gst-notice-management-software | "Notice reply support" as drafting is a crowded space. The open gap, if any, is the data: the reconciliation annexure |
| N11 | The repo has a GSTR-3B summary parser (`packages/doc-parsers/src/gstr-3b/parser.ts`) used by a separate doc-scan route. The 2B investigation (`gst-vendor-itc.ts`) does not read 3B. Its recommendation text tells the CA to "Confirm whether ITC was already claimed on these invoices in your GSTR-3B" (line 172) | [code-read] | repo | The engine compares books vs 2B. A notice compares 3B vs 2B. These are different gaps |
| N12 | The doc-scan feature has a CSV/PDF export route (`api/v1/connections/[connectionId]/scan/export`). I saw no Excel or CSV export of investigation evidence | [code-read], not exhaustive | repo | An officer-facing annexure is normally a spreadsheet. Whether findings can leave the app as one is undefined |

---

## 1. Claim re-examination

### CL-16: Not built: GSTR-9 Table 8, 17(5), OCR, IMS screen, 3B, notice reply, filing
- **Cheap check run.** Code read (N11). Correct as stated for an IMS screen, 3B preparation and notice reply. One nuance the subject leaves out: a 3B *parser* exists, so "3B claimed ITC" as an input is closer than "not built" suggests. GSTR-9 Table 8 is the same arithmetic as a notice's 2B vs 3B gap at year level (Table 8 compares ITC in 2A/2B with ITC claimed). So two items on the "not built" list (Table 8, notice support) mostly share one engine. [estimate: persona judgement, verify with a CA]
- **Assumptions under it.** ASM-034 (notices can wait), ASM-017 (Table 8 is a wide pain), ASM-032 (missing 17(5) is tolerable).
- **What settles it.** In 3 interviews, ask how the firm builds a Table 8 difference and how it builds a 2B vs 3B notice reply. If the steps are the same, the build options collapse into one (Q-NL-16).

### CL-21: IMS accept and reject decided by hand; genuine invoices rejected by mistake
- **Cheap check.** None possible without a firm. Only one source: CA1 [claim]. Frequency not measured.
- **Notices angle.** A wrong *reject* loses the credit (the supplier must re-issue or amend). It is a money loss, rarely a notice. A wrong *accept* of an invoice that is not the client's is the notice risk: ITC claimed on a bill the client never received. So the IMS pain splits into two halves with different stakes, and the subject treats them as one.
- **Assumptions.** ASM-031 (IMS advice is safe), ASM-055 (CA1's words hold).
- **What settles it.** Ask for a count: wrong rejects and wrong accepts in the last 3 months, and what each cost (Q-NL-02, Q-NL-20).

### CL-42 (implicit): Findings correct on real data
- **Cheap check.** None today: 0 real files [measured]. 60 findings with no unexplained cause, 18/18 caught [measured], on generated data only.
- **Notices angle.** In a notice the bar is higher than "correct". A figure that goes into a reply annexure is signed by me and read by an officer looking for holes. One wrong row costs credibility on the whole reply. A filing-time false flag costs the CA ten minutes. A notice-time false row costs the client the argument.
- **Assumptions.** ASM-030, ASM-051.
- **What settles it.** Five real client months, CA-checked, with the share of findings accepted as correct (Q-NL-01), and a CA check of the owner's verification (Q-NL-10).

### CL-43 (implicit): IMS guidance is safe to act on
- **Cheap check.** Read the advice text in the subject: "expected next period, do not reject in IMS" and "ask the client; book it, or reject in IMS". The second is fine; it asks the CA to decide. The first predicts supplier behaviour from history. That is a forecast, and a forecast is not evidence.
- **Who carries the blame.** If the supplier never files and 16(4) passes (N7), the credit is lost. The client blames the CA. The CA will blame the tool once, then stop using it.
- **Assumptions.** ASM-031.
- **What settles it.** Back-test on generated data is not enough. On real 2B history, how often did a "habitual late filer" fail to file within the next 2 periods? (Q-NL-02, Q-NL-21)

### CL-44 (implicit): Notice work can be out of scope
- **Cheap check.** The owner's own field note asks question A ("how much of a GST notice reply is law, and how much is finding old data?"). So the owner already suspects notices matter. Nobody has answered it [claim: no reply recorded in the baseline]. N3 shows FY 2023-24 notices keep landing through 2027 [computed].
- **Assumptions.** ASM-034, ASM-035.
- **What settles it.** Q-NL-05 and Q-NL-13 to Q-NL-15 in the next 3 interviews, asked of filing CAs too. Filing CAs also get notices for their own clients.

### CL-47: Known gaps: 17(5) 0/2; a double-entered bill not named
- **Cheap check.** Both [measured]. Whether the planted double-entered bill sits inside the 18/18 is open (register F6, Q-033). I did not look; the source is not given to the panel.
- **Notices angle.** These two gaps are exactly the lines an officer adds to an ITC notice. Blocked credit under 17(5) (hotel, catering, club, motor vehicle) is a standard scrutiny point [estimate: persona view, verify]. A bill booked twice means ITC claimed twice, which must be paid back. The tool's strongest features (GSTR-1 checks) have the weakest link to notices. Its weakest features (17(5), named duplicates) have the strongest link. See section 3.
- **Assumptions.** ASM-032, ASM-033.
- **What settles it.** Q-NL-03, Q-NL-04.

---

## 2. Scenario walk: a DRC-01A for FY 2023-24, excess ITC Rs 4.1 lakh

A Monday in December 2026. A client of a filing CA friend forwards a DRC-01A: FY 2023-24, excess ITC of Rs 4.1 lakh [claim: scenario], the difference between 2A/2B and 3B. Reply due in 30 days [claim: scenario; see N5]. The filing CA sends it to me.

Markers: **[UNDEFINED]** = the subject does not say. **[CONTRADICTED]** = evidence goes against it. **[NO GAIN]** = adds nothing over what I do today.

### 2a. How I build the reply today

| Step | What I do | Where the data is, who has it | Time, my guess | What is missing or slow |
|---|---|---|---|---|
| 1 | Read the intimation. Is the figure annual or month-wise? Which comparison did the officer use: 3B Table 4(A)(5) "all other ITC" vs 2B, or total 4(A) incl. imports, RCM, ISD? | The notice PDF | 20-30 min [estimate] | Officers often compare a total that includes import IGST, RCM and ISD credit against 2B B2B only [estimate: persona view, verify]. Spotting that is half the defence |
| 2 | Pull 12 months of filed 3B, the annual 2A, 2B for Apr 2023 to Mar 2024 **and** the following months up to the 16(4) cut-off (N7), plus GSTR-9/9C if filed | Portal. The filing CA has the login; the client may have changed CA since 2024 | 1-2 h, plus days of waiting if the login is with someone else [estimate] | 2B months needed: 12 + about 7-8 = about 19-20 months [computed: Apr 2023-Mar 2024 is 12, Apr-Oct/Nov 2024 is 7-8]. GSTR-9 may not exist: turnover up to Rs 2 Cr was exempt for FY 2023-24 [verified: https://www.business-standard.com/finance/personal-finance/what-is-gstr-9-is-filing-gstr-9-mandatory-124120200258_1.html] |
| 3 | Get the FY 2023-24 purchase register from the books | Client's Tally, or the previous accountant's backup. This is the slowest step | 2-10 days elapsed, 1-3 h of my time chasing [estimate] | Old Tally data is often in a backup nobody can open, or in a different company year. The client "will send it tomorrow" for a week |
| 4 | Invoice-level match: purchase register vs 2A/2B, month by month, then year | My own Excel, VLOOKUPs, pivot | 3-6 h for a client with a few hundred purchase bills [estimate] | Invoice numbers formatted differently in books and 2B; supplier GSTIN typos |
| 5 | Sort the Rs 4.1 lakh into causes | My judgement on the matched sheet | 1-3 h [estimate] | Typical causes: (a) timing: bill of FY 2023-24 in a later 2B before the 16(4) cut-off; (b) prior-year bill claimed this year; (c) imports, RCM, ISD that are not in the B2B part of 2B; (d) ITC reversed and later reclaimed; (e) supplier filed under the wrong GSTIN, or as B2C; (f) supplier never filed: genuine exposure; (g) bill booked twice; (h) blocked under 17(5) [estimate: persona list, verify with 2-3 notice CAs] |
| 6 | Collect support for each defended cause: invoices, payment proof, supplier ledger confirmations or CA certificates, import BoEs, RCM challans | Client, suppliers | Days elapsed, 1-2 h my time [estimate] | Suppliers do not reply. This is where 30 days goes |
| 7 | Decide with the client: pay the genuine part through DRC-03 with interest now, contest the rest | Client meeting | 30-60 min [estimate] | Needs the interest figure. Illustration if the whole Rs 4.1 lakh had been utilised from mid-FY: 4,10,000 x 18% = 73,800 a year; x 38/12 years (Oct 2023 to Dec 2026) = about Rs 2.34 lakh [computed; the 18% rate and "utilised" condition under Section 50(3) are my recollection, to verify; the Oct 2023 midpoint is an estimate] |
| 8 | Write the reply: facts, reconciliation annexure, legal grounds (no circular relief for FY 2023-24, N8), request for hearing. Upload in Part B | Me | 2-4 h [estimate] | The law part is short for this kind of notice. The annexure is the reply |

**My total, as a guess:** about 10-20 hours of my time over 2-3 weeks elapsed, of which roughly two thirds is finding and matching data and one third is law and writing [estimate: persona guess; this is exactly field note question A and must be asked, Q-NL-05].

### 2b. Does AcctQAI, as built today, help?

| Step | Help today? | Why |
|---|---|---|
| 1 | No | Nothing reads a notice. Fine; I do not want it to |
| 2 | No | Nothing fetches 3B or 2B from the portal (owner decision: no scraping). I download them as today. **[NO GAIN]** |
| 3 | No | The pain is getting old books from the client. A tool cannot fix that. **[NO GAIN]** |
| 4 | **Partly, maybe.** | The 2B vs books engine matches invoices per client per month [claim]. That is step 4. But: (i) is a 12-to-20-month run for one client possible? Each 2B is attached by a loader script only; through the app a second 2B connection "stops the investigation" for two clients in the same month (README L86-88). One client over 20 months is **[UNDEFINED]**. (ii) Does it handle FY 2023-24 formats (2B layouts changed; IMS did not exist then)? **[UNDEFINED]**. (iii) It compares **books vs 2B**, not **3B vs 2B** (N11). The officer's number is 3B vs 2B. The bridge from books to 3B (what was actually claimed in which month) is still my Excel **[CONTRADICTED: the notice gap is a different gap from the one the engine computes]** |
| 5 | **Partly** | "Habitual late filer, expected next period" is close to cause (a), timing. "Supplier never filed" is cause (f). But (c) imports, RCM, ISD; (d) reversal and reclaim; (e) wrong GSTIN are **[UNDEFINED]** as categories. (g) bill booked twice is shown only as a month total [measured]. (h) 17(5) is 0/2 [measured]. The two causes an officer is surest to win on are the two the tool misses |
| 6 | Slightly | Draft vendor follow-ups exist [claim]. For a notice I need a request for a ledger confirmation or a supplier CA certificate, not "please file your return". Wording **[UNDEFINED]** |
| 7 | No | No interest computation. Fine; I would check it myself anyway |
| 8 | No, and the format is wrong | The Health Check PDF is client-facing and branded. An officer needs a plain spreadsheet annexure: month-wise and party-wise. Investigation export to Excel or CSV is **[UNDEFINED]** (N12). Also, uploaded tables are deleted after 90 days [claim]. A notice on FY 2023-24 arrives about 2.5 years after the period ends [computed: Mar 2024 to Dec 2026 = 33 months]. So a filing-time run done back in 2024 would be long gone. Materialised evidence on findings survives (CLAUDE.md principle 6), but only if the run happened |

**Net today:** it might save part of step 4 (2-4 h of 10-20 h [estimate]) if a 20-month single-client run works and I accept that books and 3B differ. It does not touch the slowest part (getting data, steps 2, 3, 6) or the format I must submit (step 8).

### 2c. What would have to exist for it to help

Minimum, in order of value to me (persona hypothesis, each to test):
1. **3B in the comparison.** Read the 12 filed 3Bs (the parser exists, N11) and show the officer's gap: 3B Table 4(A) month by month vs 2B, and the split of 4(A)(1) imports, (3) RCM, (4) ISD, (5) all other.
2. **A year-plus window for one client**: FY months plus the next FY's 2B up to the 16(4) cut-off, so timing differences are matched automatically.
3. **A cause for every rupee of the gap**, in categories that map to a reply paragraph: timing, prior year, imports/RCM/ISD, reclaimed reversal, wrong GSTIN, not filed, booked twice (named, not a month total), 17(5) suspects (flagged from expense heads for the CA to decide).
4. **An Excel annexure** an officer can follow, with evidence rows. No branding, no AI text.
5. **A "pay now" figure**: the not-defensible part, with Section 50 interest shown as arithmetic, for the CA to verify.

Not needed: reply drafting. Drafting tools exist (N10) and I write the law part myself in an hour or two. An engine that is "computed, not generated" is a better fit for the annexure than for the prose. Positioning stays clean: the CA writes and signs the reply; the tool builds the table.

Most of 1-3 is also what GSTR-9 Table 8 needs (CL-16 note). That is the one place where a notice use and a filing-season use share one build. Still, under the owner's rule, nothing is built until a real file proves it.

### 2d. Would I tell five CA friends about it, and in what words?

**Today, for notices: no.** It does not touch my notice work, and I would look foolish recommending a tool that cannot see 3B.

**Today, for GSTR-1: only after I see it work on one real file of my own,** and then in these words (hypothesis):
> "There's a free page you open on your own laptop, it uploads nothing, and it tells you which GSTR-1 lines the portal will drop before you upload. Early stage, built by an engineer, not a CA. Try it on your worst trading client before the 11th and check it yourself."

**If 2c existed and worked on one real FY 2023-24 file:**
> "Load the client's purchase register, 3Bs and 2Bs; it gives you the 2B vs 3B gap month-wise with a cause on every line, as an Excel annexure. You still write the reply. It saved me the VLOOKUP day."

**What would make me warn people off (hypothesis):** one wrong rupee in an annexure; anything that sounds like "AI writes your reply"; data kept longer than said, or masked text leaving India without saying so (register C-18); a findings guarantee (playbook rule 1); any hint that a client could use it without a CA.

---

## 3. Do the filing-time slips AcctQAI catches actually become notices later?

| Slip the tool catches | Becomes a notice? | Path | Tag |
|---|---|---|---|
| GSTR-1 line dropped for bad HSN | Rarely by itself | The buyer still gets the bill if the B2B part went through; an HSN summary mismatch alone rarely leads to a demand | [estimate: persona view, verify] |
| GSTR-1 bill dropped for a cancelled buyer GSTIN | Sometimes | If the bill is never reported, output tax is short against books, e-invoice or e-way bills. 3B is now auto-filled from GSTR-1 and locked (register F1), so the gap is not fixed in 3B. Shows up at GSTR-9 or a data-analytics scrutiny | [estimate], F1 [verified in register] |
| CGST+SGST charged on an inter-state sale | Yes, but late | Wrong tax head: pay IGST, claim refund of CGST/SGST. Often found in audit | [estimate] |
| ITC claimed though the supplier never filed (2B vs books) | **Yes, directly** | DRC-01C within days if over threshold (N6); ASMT-10 or DRC-01A years later (N3, N4). This is the scenario | [verified] path |
| Bill in 2B not in books, accepted in IMS though not the client's | Yes | ITC on a bill the client did not receive | [estimate] |
| Genuine bill wrongly rejected in IMS | No, it is a money loss | Credit lost unless the supplier amends | [estimate] |
| Bill booked twice | Yes, at audit or scrutiny | ITC claimed twice | [estimate]; tool shows month total only [measured] |
| 17(5) blocked credit | Yes, common | Standard scrutiny point | [estimate]; tool 0/2 [measured] |

**Reading (hypothesis):** the GSTR-1 checker saves minutes now. The 2B vs books engine prevents notices later. The pitch "one client's month in one place" lists GSTR-1 first; the notice-prevention story ("abhi reverse = sasta, notice ke baad = mehenga", CA1 meeting L42-43) belongs to the 2B half. CA1 also said "the notice will tell us anyway" (register C-14). The honest answer to that objection is the cost of interest plus my fee, and the subject drops it.

---

## 4. Is there a stronger wedge in notices than in GSTR-1?

**For (hypothesis):**
- Every notice has a date, a rupee figure and a client who is scared. Fees for a reply are charged per matter, so a tool that saves hours on one notice has a clear value [estimate: fee levels unknown, Q-NL-14].
- FY 2023-24 notices run through 2027 (N3). That is a season that starts now, unlike GSTR-9 for FY 2025-26, which ends in 15 days [computed in register F5].
- Notice CAs are hubs. One of us talks to many filing CAs and creates content.
- The data part (steps 2-6) has no circular to shortcut it for FY 2023-24 (N8).

**Against (hypothesis):**
- Episodic. Notices are not monthly. The verdict's "use" (twice, unasked) may still be met by a notice CA with several matters, but "monthly" as the firm rhythm fails (challenges ASM-028).
- The data is old and messy: a different Tally year, a previous accountant, IMS-era formats not matching 2023 2B layouts. Robustness is unproven even on current data (0 real files [measured]).
- Liability is higher. A wrong row goes to an officer. The owner is not a CA and cannot verify a reply (ASM-051).
- Drafting is crowded (N10). The open gap is the annexure, and whether drafting tools already build one from data is unknown (Q-NL-17).
- It is a new direction under verdict rule 4 unless interviews score it above GSTR-1.

**Persona verdict, to be tested:** not a better *front door* for this owner now. It may be the better *reason to pay* for the 2B half, and the best *referral channel*. Test with questions, build nothing.

---

## 5. How CAs evaluate tools they hear about from peers (hypothesis)

What I do when a friend mentions a tool:
1. Ask the friend one question: "Apne client pe chalaya? Kya mila?" If they have not run it on a real client, I stop there.
2. Check the price page. No price shown reads as "they will chase me".
3. Ask where the data goes. "Local, no upload" is the strongest sentence in this product. "Hosted in Mumbai" is weaker when masked text goes to LLM providers abroad (register C-18).
4. Run it once on my messiest file. If the first run fails at file load, I do not try again.
5. Look for "AI". If the numbers look AI-generated, I distrust them all.

What would make me recommend it: a real file of mine where it named something I had missed, in a format I could paste into my working papers.
What would make me warn against it: section 2d list.

Content-creator angle: I get pitched often. I would only mention a tool I used on a real file. I would want no payment, so I can say so on camera. Whether ICAI rules limit a CA endorsing a product is something I would check first [UNDEFINED: not verified; Q-NL-24].

---

## 6. The "interview 10 firms" plan and the field note

- **The minutes-per-client guide does not fit me.** I have no monthly client cycle. My unit is a notice. The guide needs a second version: "the last notice you replied to, step by step, hours, where the data was" (Q-NL-05, Q-NL-13).
- **10 firms in 74 days** needs about 0.85 a week [computed in register ASM-014] against 1 in about 4 weeks so far [estimate in register]. Asking notice CAs for introductions may be faster: each of us knows many filing CAs. Untested (Q-NL-23).
- **The field note.** One page, honest, "one firm is a signal, not proof": good. Problems as I would read it:
  - Question A (notices) is its best question, and the plan never follows it up. The note asks it; the product ignores the answer.
  - "Field note 01 of 10" with one firm signals a series. If note 02 does not follow, the series itself looks abandoned.
  - It is in English for Hindi and Gujarati speaking firms.
  - It gives me numbers "to use" later. That is a fair offer to a creator, but only after 10 firms exist.
  - "None of this was described as a problem. It was described as the work." That line works. It is the only line I would quote.
- **What I would not like:** being sent the field note in a cold DM with no specific question for me. A one-line reply to A is easy; I would answer if asked by name with my own notice work in mind.

---

## 7. Challenges to other areas

- **ASM-028 / ASM-016 (monthly rhythm):** notice work is episodic. If the notice use is ever counted, "used monthly" undercounts it.
- **ASM-017 (GSTR-9 Table 8):** the Table 8 engine and the notice annexure share most logic (2c). This is an argument for asking about both together, not for building either now.
- **ASM-044 (90-day retention):** a 90-day window is short for notice evidence that is needed 2-3 years later [computed: 33 months in 2b]. Keeping data longer needs explicit consent (owner rule). There is a real tension between "delete fast" (trust) and "keep evidence" (notice defence). The firm should keep its own export, which needs N12 resolved.
- **ASM-043 (masked text abroad):** litigation CAs read data terms closely. "Stored in India" in the playbook is not the whole truth (register C-18).
- **ASM-039 / ASM-046:** competitors for the notice annexure are not on the context list: the drafting tools in N10, and ClearTax's notice tracker.

---

## 8. Questions

One per assumption in my area first (Q-NL-01 to Q-NL-12), then extras. "Who" is one of: owner | stakeholder interview | web check | spike.

| # | Question (usable as-is) | Why it matters | Tests | Who |
|---|---|---|---|---|
| Q-NL-01 | On the first 5 real client months, after the CA checked every finding: how many did they accept as correct, how many were wrong, and how many did they call "correct but useless"? | Generated-data accuracy (0 unexplained of 60 [measured]) says nothing about real books | ASM-030, CL-42 | stakeholder interview + owner log |
| Q-NL-02 | "Tool kahe 'pending rakho, supplier agle mahine file karega', aur supplier kabhi file na kare: zimmedari kiski? Ye advice maanne se pehle aap kya dekhna chahoge?" And from real 2B history: of suppliers flagged as habitual late filers, what share filed within 2 periods? | A wrong "keep pending" loses credit after the 16(4) cut-off (N7) | ASM-031, CL-43 | stakeholder interview + spike on real 2B history |
| Q-NL-03 | "17(5) wala blocked credit abhi kaise pakadte ho? Agar report mein likha ho 'blocked credit check nahi hua', toh report bhejoge ya nahi?" | A report that implies "ITC checked" but misses 17(5) looks negligent in a notice | ASM-032, CL-47 | stakeholder interview |
| Q-NL-04 | Owner first states whether the planted bill-booked-twice is counted in the 18/18. Then to a CA: "Mahine ka total difference dikhe, par kaunsa bill do baar chadha woh na dikhe: kaam ka hai?" | In a notice, a bill booked twice must be named and paid back | ASM-033, CL-47 | owner + stakeholder interview |
| Q-NL-05 | "Pichhla GST notice jiska reply aapne diya: step by step, kitne ghante purana data dhoondhne aur milaane mein gaye, kitne law aur likhne mein?" (last notice, not "usually") | Field note question A, never answered. Decides whether notice data work is a real pain | ASM-034, CL-44 | stakeholder interview |
| Q-NL-06 | "Is evidence table ko notice ke reply ke annexure mein lagaoge? Kya missing hai: 3B ka column, month-wise, party-wise, kuch aur?" (show one real finding's evidence rows) | Evidence rows may not be in the form an officer accepts | ASM-035 | stakeholder interview |
| Q-NL-07 | Show the 2B finding and a Hindi query answer side by side: "Inme se kis number pe bharosa karoge bina check kiye, kis pe nahi? Kyun?" | If the query feature makes the whole tool look "AI-generated", the computed findings lose trust | ASM-036, CL-14 | stakeholder interview |
| Q-NL-08 | "Client ka data kisi bahar ke aadmi ko dikhane se pehle aap kya karte ho: client ki permission, NDA, engagement letter mein clause, kuch nahi?" | Careful firms may refuse "run it for them" on professional grounds, not product grounds | ASM-037, CL-27 | stakeholder interview |
| Q-NL-09 | "Supplier ne file nahi kiya toh supplier ko kaun bolta hai: aap, ya client? Notice aane ke baad supplier se ledger confirmation kaun mangta hai?" | Decides whether draft vendor follow-ups are used, and whether they should be rewritten as confirmation requests | ASM-038, CL-13 | stakeholder interview |
| Q-NL-10 | Can a friendly practising CA check the owner's verification of the first 2 real client months? Count their corrections and the hours it took them | If verification needs a CA's hours, "run it for them" does not scale and wrong rows reach firms | ASM-051, CL-39, CL-42 | owner + stakeholder |
| Q-NL-11 | Owner rule check: every item this panel puts into the plan carries a named real-interview question and a date. How many do, at the next Sunday review? | Simulated CA opinions must not become a roadmap | ASM-056 | owner |
| Q-NL-12 | Of the next 5 interviews, how many are with CAs who do not know the owner or the referrer? Do their pain scores differ from CA1's? | Warm interviews give polite yes (CA1's yes was conditional) | ASM-057, CL-18, CL-23 | owner log |
| Q-NL-13 | "Aapke GST clients mein pichhle 12 mahine mein kitne notices aaye: ASMT-10, DRC-01A, DRC-01C, DRC-01? Inme se kitne ITC 2B vs 3B wale the?" | Sizes the notice pain per firm and shows which notice type dominates | ASM-034, CL-44 | stakeholder interview |
| Q-NL-14 | "Ek ASMT-10 ya DRC-01A reply ka client se kitna fee lete ho? Agar data milaane ka kaam aadha ho jaaye, fee wahi rahegi, ya zyada notice le paoge?" | Turns saved hours into money, or shows there is none | ASM-034, ASM-018 | stakeholder interview |
| Q-NL-15 | "Notice aaya toh purane saal ki books kahan milti hain: aapke office mein, client ke Tally mein, pichhle CA ke paas? Laane mein kitne din lagte hain?" | If data retrieval is the bottleneck, no tool fixes it, and the saving is only in matching | ASM-034, CL-44 | stakeholder interview |
| Q-NL-16 | "GSTR-9 Table 8 ka difference aur 2B vs 3B notice ka reconciliation: dono ek hi Excel se banate ho, ya alag?" | If the same, two build options collapse into one | ASM-017, CL-16, CL-30 | stakeholder interview |
| Q-NL-17 | Desk check: do NoticeAI, TaxTMI AI Drafter, GST Reply AI or ClearTax's notice tool build the month-wise 2B vs 3B annexure from the client's data, or only draft text? Read their feature pages and one demo video each | If they already build the annexure, the notice angle is a commodity too | ASM-034, ASM-039 | web check |
| Q-NL-18 | Spike, on generated data only: load one demo client's 12 monthly 2Bs plus 7 later months for one client through the app (not the loader). Does the run complete, and can the evidence leave the app as CSV or Excel? | Tests whether a notice-length window and an annexure export are even possible today (N12, README L86-88) | ASM-022, ASM-035 | spike |
| Q-NL-19 | Owner states in writing which external services the app calls during a 2B investigation, and where they are located. Then ask a notice CA: "Masked text bahar jaaye, naam aur amount nahi: chalega?" | Litigation CAs read data terms closely; the playbook's "stored in India" is incomplete | ASM-043, CL-15 | owner + stakeholder |
| Q-NL-20 | "Pichhle 3 mahine mein IMS mein galti se kitne sahi bill reject hue, aur kitne galat bill accept hue? Har ek ka kya nuksaan hua?" | Splits the IMS pain into money loss (wrong reject) and notice risk (wrong accept) | ASM-031, CL-21 | stakeholder interview |
| Q-NL-21 | Spike on real 2B history (one consenting firm): for suppliers the engine calls "habitual late filers", how often did the bill appear in the next 1, 2 or 3 periods? | The IMS advice is a forecast; it needs a measured hit rate before a CA acts on it | ASM-031, CL-43 | spike |
| Q-NL-22 | "Agar aapke client ke paas ye report 2024 mein hoti, toh ye notice aata? Kaunse hisse ka?" (ask while holding a real past notice) | Tests whether filing-time checks actually prevent notices (section 3) | CL-43, CL-44, ASM-034 | stakeholder interview |
| Q-NL-23 | Ask 3 notice or litigation CAs: "Aap kitne filing CAs ko jaante ho jinhe ye dikhana chahiye? 2 naam de sakte ho?" Count intros received vs intros from filing CAs | Tests whether notice CAs are a faster referral channel for the 10-interview plan | ASM-014, ASM-057 | stakeholder interview + owner log |
| Q-NL-24 | Web check: what do ICAI's ethics rules and guidance say about a practising CA publicly recommending a commercial software product in videos or posts? | A creator CA will not recommend anything that risks a complaint | ASM-037 | web check |
| Q-NL-25 | "Kisi CA dost ne koi naya software bataya, toh aap use kaise parakhte ho? Pehli cheez kya dekhte ho? Kab chhod dete ho?" | Shows the real evaluation path (section 5 is only a hypothesis) | ASM-036, ASM-042 | stakeholder interview |
| Q-NL-26 | "Kya hoga jiske baad aap is tool ke baare mein doosre CAs ko mana karoge?" | The warning triggers matter more than the recommend triggers for a referral-led plan | ASM-030, ASM-043 | stakeholder interview |
| Q-NL-27 | Show the field note: "Isme se kaunsi line aapko sach lagi, kaunsi marketing? Question A ka ek line ka jawab?" | Tests whether the field note earns replies and whether A gets answered | ASM-054, CL-44 | stakeholder interview |
| Q-NL-28 | Owner decides: if a firm wants findings kept for a notice that may come in 2-3 years, is that a separate, explicit consent, or does the firm keep its own export only? | 90-day deletion vs evidence needed about 33 months later [computed in 2b] | ASM-044, CL-15, CL-48 | owner |
| Q-NL-29 | "DRC-01C aaya hai kabhi? 7 din mein reply ke liye 2B vs 3B ka hisaab kaise banaya?" | DRC-01C is the fastest link from a filing-time gap to a notice (N6) | ASM-034 | stakeholder interview |
| Q-NL-30 | "Is officer ne 3B ka kaunsa total 2B se compare kiya: sirf 'all other ITC', ya import, RCM, ISD milaake? Kitni baar aisa galat comparison dekha hai?" | If wrong comparisons by officers are common, a tool that splits 3B Table 4(A) wins notices on arithmetic alone | ASM-035 | stakeholder interview |

**Count check:** 12 assumption questions (ASM-030, 031, 032, 033, 034, 035, 036, 037, 038, 051, 056, 057 each appear in Q-NL-01 to Q-NL-12) plus 18 extras = 30 [computed: 12 + 18].
