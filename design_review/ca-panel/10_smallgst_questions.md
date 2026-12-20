# 10 smallgst: Round a) questions

Critic: a small GST-heavy proprietor CA firm in a Tier-2 city. Written 2026-12-16.
Reads: `00_subject.md`, `01_register.md`, the baseline files, and the checker source in `tools/gstr1-check/` (read-only).

**SIMULATED PERSONA.** I am not a real CA. Everything below in my voice ("I would pay", "I fear", "I want") is a **hypothesis to test in a real interview, never evidence**. The only customer evidence is one interview (CA1). Every hypothesis is tied to a question in section 4.

**Who I am (persona, [estimate] throughout).** Proprietor CA in a city like Rajkot, Surat or Indore. About 150 GST clients, mostly traders and small manufacturers. Team of 6: 2 article assistants, 3 accountants, 1 senior. GST return fee about ₹1,500-3,000 per client per month. Tally Prime in the office, a desktop GST filing utility, the government offline tool, WhatsApp for everything with clients. Gujarati or Hindi at the desk, English on the screen.

Practice revenue from GST returns: 150 × ₹1,500-3,000 = ₹2.25-4.5 lakh per month [computed from the persona fee, which is itself an estimate].

---

## 0. Facts I checked for this file

| # | Fact | Tag | Source | What it changes for me |
|---|---|---|---|---|
| SG-F1 | When an uploaded GSTR-1 fails on some records, the portal shows "Processed with Error" and offers a "Generate error report" link; the report downloads as JSON and names the failing invoices. Common causes listed: invalid GSTIN, duplicates, tax mismatch | [verified] | https://help.tallysolutions.com/gstr-processed-with-error/ ; https://cleartax.in/s/gstr-1-json-errors-resolutions | **CA1's "no list of what was dropped" (ASM-002) is contradicted by public guides.** The list exists; it arrives after upload and as raw JSON. The checker's own `errors.js` reads this report, and `pain-log.md` L73-74 already says the report exists and comes "20 minutes after upload" [claim]. The product value is "before upload, readable", not "the only list there is". |
| SG-F2 | TallyPrime (help page tagged Release 5.0) can bulk-validate party GSTINs from the GSTR-1 report (F6), "only the parties relevant to your Return Period". Needs a login with e-Invoice or e-Way Bill credentials. The page does not say whether cancelled status is flagged | [verified] | https://help.tallysolutions.com/tally-prime/gst-master-setup/how-to-validate-gstin-and-hsn-online-in-tallyprime/ | A Tally Prime firm on a current release may already have a bulk buyer-GSTIN check. The checker's cancelled-GSTIN catch depends on the CA marking status by hand (SG-F8). Direct threat to CL-06 and ASM-007 |
| SG-F3 | Tally's own help tells users to validate GSTIN before GSTR-1 upload and move cancelled or inactive parties' bills to B2C (unregistered) | [verified] | https://help.tallysolutions.com/gstin-inactive-or-cancelled/ ; https://help.tallysolutions.com/tally-prime/india-gst/gst-errors-and-resolutions/ | The fix CA1 asked for "at entry time in Tally" (meeting L29-30) partly exists. Whether firms use it is the question (Q-SG-07, Q-SG-09) |
| SG-F4 | GSTR-1 Table 12 Phase-III validations compare HSN totals with other tables and were introduced **in warning mode**; only the B2B part of Table 12 is validated. Sources disagree on the start (Jan vs May 2025). No 2026 source found on whether they moved to blocking | [verified] | https://www.caclubindia.com/news/gstn-clarifies-only-b2b-section-of-table-12-in-gstr-1-is-validated-24932.asp ; https://www.taxmann.com/post/blog/gstn-issued-new-advisory-on-table-12-of-gstr-1-or-gstr-1a-manual-entry-of-hsn-will-not-be-allowed/ | Whether a wrong HSN today **drops** a line, **warns**, or **blocks** is not settled from public sources. The HSN half of the GSTR-1 pitch rests on ASM-004 and needs a real file |
| SG-F5 | QRMP (quarterly GSTR-1, optional monthly IFF) is open to taxpayers with aggregate turnover up to ₹5 crore in the current and preceding year | [verified] | https://tutorial.gst.gov.in/userguide/returns/FAQs_change_profile.htm | Many of my traders file GSTR-1 quarterly. "Monthly use" (the verdict count) is weaker for a small firm than the plan assumes (ASM-060) |
| SG-F6 | Demo practice turnovers: 14.2, 6.4, 22.5, 9.1, 31.0, 7.3, 4.1, 3.2 crore. 6 of 8 clients are above ₹5 crore, so 6 of 8 are monthly filers by force | [computed] from demo-firm/README L26-35 [claim] | | The demo looks like a mid-size firm's book. My book is mostly the 2 small ones. ASM-058 |
| SG-F7 | Diwali 2026 was Sunday 8 Nov; Labh Pancham was Saturday 14 Nov 2026 | [verified] | https://www.drikpanchang.com/diwali/labh-panchami/labh-panchami-date-time.html?year=2026 | The October GSTR-1 (due 11 Nov) and the 2B date (14 Nov) fell inside Diwali week. Gujarat traders are typically closed until Labh Pancham [estimate]. The "call the client" step in my scenario mostly fails |
| SG-F8 | In the checker, cancelled buyers are a map "marked by the CA" (core.js L164). The page remembers a buyer as cancelled after the portal rejects it (page.html L161-166), stored per browser, and re-checks active ones after 30 days (L137) | [measured] by reading the repo source | `tools/gstr1-check/core.js`, `page.html` | **On a firm's first night, the checker cannot catch a cancelled buyer unless someone marks it.** It learns from the portal's rejection, so it helps from month 2. Its memory sits in one browser, while my office has 6 people on different machines |
| SG-F9 | IMS: records with "No Action" are deemed accepted when GSTR-2B is generated on the 14th. Actions after the 14th need a 2B recompute before GSTR-3B | [verified] | https://tutorial.gst.gov.in/userguide/returns/FAQ_IMS_Dashboard.htm | Many small firms may take no IMS action at all and get deemed acceptance. The IMS advice (CL-09) only matters to firms that act on IMS. Question Q-SG-24 |
| SG-F10 | GSTR-1 late fee is ₹50 per day (₹25 CGST + ₹25 SGST), ₹20 for nil. Sources disagree on the cap | [verified] | https://cleartax.in/s/gst-return-late-fees | One day late costs a client ₹50. The deadline-night fear is **not** the late fee. It is the 3B lock (register F1), the buyer's missing credit, and the CA's name |
| SG-F11 | TallyPrime licences: Silver ₹22,500, Gold ₹67,500 (one-time, plus GST). TSS renewal: Silver ₹4,500/yr, Gold ₹13,500/yr | [verified] | https://tallysolutions.com/business-guides/tallyprime-total-cost-of-ownership-india/ ; https://tipl.tallysolutions.com/renew-tss | My yearly Tally spend is the anchor for any new tool price |
| SG-F12 | Gen GST (desktop, unlimited clients): about ₹5,000 installation plus ₹2,000/yr updates (sources disagree; an older post says ₹17,000 + ₹6,000) | [verified, sources conflict] | https://www.gartner.com/reviews/product/gen-gst-software ; https://blog.saginfotech.com/new-price-list-sag-infotech-software-tax-practitioners | A desktop filing utility for all 150 clients costs a few thousand a year |
| SG-F13 | Checker page has no `fetch`, `XMLHttpRequest` or `sendBeacon` calls; it contains two plain links (GST Search Taxpayer, the HSN master download) | [measured] by grep of `tools/gstr1-check/dist/gstr1-check.html` | | Supports "uploads nothing" (CL-04). Not a full network audit (Q-045 in the register still stands) |

### The price anchor in my head

| Line | ₹ per year | Tag |
|---|---|---|
| Tally Gold TSS | 13,500 | [verified SG-F11] |
| Desktop GST utility updates | ~2,000 | [verified SG-F12, sources conflict] |
| My whole GST software stack | ~15,500, about ₹1,290 a month | [computed: 13,500 + 2,000; 15,500 / 12] |
| Playbook price for AcctQAI | 25,000-40,000 | [claim playbook L22] |
| AcctQAI ÷ my whole stack | 1.6x-2.6x | [computed: 25,000 / 15,500 = 1.61; 40,000 / 15,500 = 2.58] |
| Same, if I am on Silver | 3.8x-6.2x | [computed: 4,500 + 2,000 = 6,500; 25,000 / 6,500 = 3.85; 40,000 / 6,500 = 6.15] |

In my voice (hypothesis): "You want me to pay two to six times what I pay for Tally and my filing software together, for a checker that does not file. That is the end of the meeting." This is the sharpest version of CA1's objection (CL-23) for a firm like mine.

### The value of one GSTR-1 mismatch, on staff cost alone

| Step | Number | Tag |
|---|---|---|
| Accountant salary | ₹18,000 a month | [estimate, Tier-2] |
| Working hours | 26 days × 8 h = 208 h | [estimate] |
| Cost per hour | 18,000 / 208 = ₹87 | [computed] |
| Minutes per mismatch hunt (senior + junior) | 60-90 | [estimate; CA1 gave no minutes, CL-18] |
| Staff cost per mismatch | ₹87-130 | [computed: 87 × 1.0 to 87 × 1.5] |
| Mismatches per month in my firm | 10 | [estimate; unknown, ASM-001] |
| Staff cost per month | ₹870-1,300 | [computed: 10 × 87 to 10 × 130] |

At ₹1,000 a month for a tool [estimate], the saving is about 1x the price [computed]. The owner's own rule says 20x makes the objection disappear and 2x means "not worth building for this firm" (pain-log L50-52). **On staff cost alone, the GSTR-1 hunt fails the owner's own test for a firm like mine.** If the pain is worth money, it is worth it for other reasons: the night of the 10th (the queue behind the stuck client), the 3B lock, the buyer calling my client about missing credit, and my name. None of those has been measured. Q-SG-10, Q-SG-27.

---

## 1. Claim re-examination

| Claim | Cheapest check run now | Result | Assumptions under it | What would settle it |
|---|---|---|---|---|
| **CL-01** GST checking tool for CA firms on Tally and portal files | Read what it does on the files I hold: GSTR-1 JSON (checker), ledger + 2B (web app) | For my firm the realistic files are Tally exports and the offline-tool JSON. The web app needs a ledger and 2B per client, and only the loader script attaches 2B to a client (README L86-88) | ASM-006, ASM-027 (midfirm), ASM-022 (midfirm) | One firm loads 3 of its own client exports without help, end to end |
| **CL-03** GSTR-1 checker built and works, 34/34 | Read the test basis: planted problems on generated data, 5/18 rates (README L17) | 34/34 [measured] is a test of the checker against its own author's idea of portal rules. It is not a test against the portal | ASM-005, ASM-008, ASM-004 | Q-SG-05: one real rejected file plus its portal error report; count named-in-advance vs dropped |
| **CL-05** Reads portal JSON, Excel, Tally XML (beta) | Listed `tools/gstr1-check/samples`: one Tally daybook XML, offline-tool CSVs, a sales register | Every sample was made by the owner. Real Tally XML varies by release, company settings and voucher types [estimate] | ASM-006 | Q-SG-06: 3 real exports from 3 firms, count clean loads |
| **CL-06** Names lines the portal will drop or flag | Web check SG-F1 to SG-F4; code read SG-F8 | (a) The portal does give a per-record error report [verified], so "will drop, unnamed" is half true: named, but late. (b) HSN may now warn, not drop [verified warning mode; current status unknown]. (c) Cancelled GSTIN is caught only if marked by hand or learned from a past rejection [measured]. (d) Tally Prime has bulk GSTIN validation for logged-in users [verified] | ASM-002, 003, 004, 007, 009 | Q-SG-02, Q-SG-04, Q-SG-07: one real upload with one bad HSN and one cancelled buyer, and what the portal and Tally say |
| **CL-09** Late-filer recognition with "do not reject in IMS" | SG-F9: no action means deemed accepted | A firm that never touches IMS gets no value from "do not reject". The advice also needs several months of 2B history per client in the app; a new firm has none on day 1 [inference from README L66-67] | ASM-031 (notices), ASM-060 | Q-SG-24: how many of my clients do I act on in IMS at all |
| **CL-18** CA1: mismatch "happens every time" | Read meeting notes | No minutes, no count, no client share. "Every time" was said about trading clients with 400-500 HSN lines, which is a slice of a book, not all 150 | ASM-001, ASM-010 | Q-SG-01, Q-SG-10 at 3 more firms, asked without naming GSTR-1 first |
| **CL-20** Paper bills entered into Tally by hand | Read meeting notes, L8 | One interview. If entry is where my hours go, the hours interview will point to OCR, which is not built and is a "new direction" under the verdict rules | ASM-011 | Q-SG-11: hours of entry vs hours of checking, for my last real client |
| **CL-24** Interview 10 firms on minutes per client | Count: 1 done by 16 Dec [claim]; target was 5 by 1 Dec (verdict L30). 9 more in 74 days ≈ 0.85 a week [computed in register F4/ASM-014] | December is GSTR-9 month and the 11th/20th are blocked for me | ASM-013, ASM-014, ASM-050 | Q-SG-13, Q-SG-14 |
| **CL-25** Hindi deck, field note, 15-min demo | Read the field note | The field note is written to a content creator, in English, with a reference to their video. It is not addressed to a Tier-2 proprietor and is not in Gujarati. Deploy and demo load unverified [measured] | ASM-054, ASM-012, ASM-023 (midfirm) | Q-SG-21: replies per asset type |
| **CL-27** Offer to "run it for them" | Read playbook L124-131 | Needs the client's month to leave my office and go to a non-CA outsider. My professional duty is to my client [estimate; see ASM-037 notices] | ASM-015, ASM-039 not applicable, ASM-037 | Q-SG-15 |
| **CL-33** (implicit) GSTR-1 is the strongest pain to lead with | Staff-cost maths above | About 1x saving on staff cost [computed]. Pain-log score 4/?/4 [claim] is below the 12/15 build bar | ASM-001, 002, 003, 010, 055 (midfirm) | 3 firms bring it up unprompted (Q-055 in the register) and give minutes |
| **CL-35** (implicit) Demo on generated data leads to real files | SG-F6: demo book is 6/8 above ₹5 crore | The demo shows a book unlike mine. A demo on my own rejected file needs no generated data at all | ASM-058, ASM-016 | Q-SG-22: offer "bring last month's rejected file" vs "see the demo", count conversions |
| **CL-39** (implicit) Owner can hand-run and verify months | The owner is a software engineer, not a CA (field note footer) | Verifying "move this bill to B2C" needs the cancellation date, the buyer's side and a judgement the checker itself defers to the CA (core.js L142) | ASM-050, ASM-051 (notices) | Q-051 in the register; Q-SG-25 |
| **CL-45** (implicit) Hindi support fits Hindi/Gujarati firms | Grep of the subject: Hindi queries only; no Gujarati anywhere | Rajkot and Surat desks speak Gujarati [estimate]. The query feature is not the GSTR-1 checker; the checker screens are English | ASM-012 | Q-SG-12 |
| **CL-46** GST context: 5/18 slabs, due dates | Register F3 + SG-F5, SG-F7, SG-F9 | 40%, 3%, 12% and others also exist [verified F3]. QRMP means quarterly GSTR-1 for many small clients [verified SG-F5]. October 2026 deadline fell in Diwali week [verified SG-F7] | ASM-008, ASM-060 | Q-SG-08, Q-SG-20 |

---

## 2. Scenario walk

**Setting.** 10 November 2026, 7 pm, the day before the October GSTR-1 is due. Two days after Diwali [verified SG-F7]. 40 clients still pending (all monthly filers, since quarterly filers' Q3 is not due now [verified SG-F5]). A junior uploads a trader's JSON. The portal total is off by ₹3.2 lakh against the sales register.

Marks: **[SAVES]** real minutes saved; **[ADDS]** a new step; **[NOTHING]** adds nothing over today; **[UNDEFINED]** the subject does not say; **[CONTRADICTED]** evidence says otherwise. All minutes are [estimate] unless tagged.

### 2a. Tonight without AcctQAI

| # | Time | Who | What, with which tool | Minutes |
|---|---|---|---|---|
| 1 | 19:00 | Junior | Exports GSTR-1 from Tally (or prepares it in the offline tool), uploads JSON on the portal. Waits for processing | 5-20 (pain-log says the error report takes ~20 min [claim]) |
| 2 | 19:20 | Junior | Sees "Processed with Error" or a total that does not tie: ₹3.2 lakh short. Calls the senior over | 5 |
| 3 | 19:25 | Senior | First guess from experience: a buyer whose GSTIN is cancelled, since ₹3.2 lakh is one or two big B2B bills, not a few HSN lines. Sorts the B2B bills by value in Excel | 10 |
| 4 | 19:35 | Senior | Opens the portal's Search Taxpayer for the 10-15 biggest buyers, one captcha each | 10-20 |
| 5 | 19:55 | Senior | If nothing is found, clicks "Generate error report", waits, downloads the zip, opens the JSON in Notepad or Word and searches for the error (the method public guides describe, SG-F1) | 15-30 |
| 6 | 20:20 | Senior | Finds one buyer cancelled. Must know the cancellation date vs the invoice date before moving the bill to B2C (moving a genuine B2B bill costs the buyer their credit) | 5 |
| 7 | 20:25 | Senior, phone | Calls the client to confirm. **Diwali week: the shop is shut, the owner is at their village or temple** [estimate]. No answer | 5-10, often no result |
| 8 | 20:35 | Senior decides | Either moves the bill to B2C on the portal evidence, or files without it and fixes later in GSTR-1A (register F1). Re-uploads only the corrected invoices (re-uploading the whole file creates duplicates, core.js L149) | 15 |
| 9 | 20:50 | Junior | Waits for processing again; ties totals; files with EVC/DSC | 10-20 |
| | | | **Total on this one client** | **85-140 min, 2 people** [computed: sum of ranges above] |
| 10 | all evening | The other 39 | The senior is off the queue for ~1.5-2 hours. That is the real cost tonight: the queue, not this client | [UNDEFINED in the subject: nobody has measured the queue effect] |

Staff cost of this one client: about 2-4 staff hours × ₹87 = ₹174-348 [computed from the ₹87/h estimate]. Late fee if it slips past midnight: ₹50 for the client [verified SG-F10].

### 2b. Tonight with the AcctQAI checker

| # | Step | Mark | Note |
|---|---|---|---|
| 1 | Before upload, the junior opens the checker HTML on their own laptop | **[UNDEFINED]** | Is it installed on all 6 machines? Who updates the HSN master in each copy? The subject does not say how a small office deploys a local HTML file |
| 2 | Drops the JSON (or Tally XML, beta) | **[ADDS]** 1-3 min per client | If the junior runs it on all 40 pending clients: 40 × 2-3 = 80-120 min added tonight [computed]. Run only on trading clients with history: much less. The subject does not say which clients to run it on |
| 3 | Checker flags short/unknown HSN, mistyped GSTIN (checksum), CGST+SGST on inter-state | **[SAVES]** for these | These are caught instantly with a named bill. Real value, if the portal still drops or flags them (ASM-004, SG-F4) |
| 4 | The ₹3.2 lakh bill to the cancelled buyer | **[CONTRADICTED]** for night 1 | The checker only knows a buyer is cancelled if someone marked it or the portal rejected it before in this same browser [measured SG-F8]. On the first run it is **not** caught pre-upload. The junior uploads, gets the same mismatch as 2a step 2 |
| 5 | After rejection, the senior drops the portal error zip into the checker | **[SAVES]** 15-30 min | Replaces 2a step 5 (Notepad search) with a readable list. The checker then remembers the buyer for next month (on that browser) |
| 6 | Cancellation date and the client call | **[NOTHING]** | The checker itself says "confirm with the buyer and on the GST portal first" (core.js L142). Diwali phone call still fails |
| 7 | Re-upload, file | **[NOTHING]** | Same as today |
| | **Net tonight, this client** | | Saves about 15-30 min on the hunt [estimate]. Adds 1-3 min per client checked. On a 40-client night, net can be **negative** if it is run on every client |
| | **Net from month 2** | | If the same browser is used and the buyer stays cancelled: the bill is caught before upload, saves one full upload round (2a steps 1-9, ~85-140 min) [estimate]. **This is the real saving, and it starts in month 2, not in the demo** |

Where the checker would win on night 1: a file where the mismatch is from HSN lines or a mistyped GSTIN, if the portal still drops those (ASM-004 unknown). Where it adds nothing: the cancellation-date judgement and the client phone call.

### 2c. The 14th to the 20th: 2B, IMS, GSTR-3B

| Date | What my office does today | With AcctQAI | Mark |
|---|---|---|---|
| 14 Nov | GSTR-2B generated [context]. Labh Pancham [verified SG-F7]: office reopens, clients start answering | Nothing yet | |
| 14-17 | 2B vs purchase register: CA1's firm does it inside Tally (meeting L9). For many small traders: download 2B, compare in Tally or Excel | Export each client's ledger, upload to the hosted app, attach the 2B. Attaching 2B to a specific client works only through the loader script; through the app, a second client's 2B for the same month stops the run (README L86-88) | **[ADDS]** an export + upload step per client. **[CONTRADICTED]** "the firm can run it alone" for 2+ clients |
| 14-17 | Same | "Supplier never filed, ITC at risk" | **[NOTHING]** over Tally Prime's own reconciliation, if the firm uses it (ASM-046, techfirm). CA1 already does 2B in Tally |
| 14-17 | Same | "Habitual late filer, expected next period, do not reject" | **[SAVES]** some judgement minutes, **if** the app holds months of this client's 2B history. Day 1 of a new firm: no history, so **[UNDEFINED]** |
| 14-17 | Same | "In 2B, not in books: ask the client; book it, or reject in IMS" | **[SAVES]** this is the one finding CA1 accepted after relabel (meeting L37-41). It is a WhatsApp to the client, not a portal action |
| 14-19 | IMS: most small firms likely take no action, so records are deemed accepted [verified SG-F9; "most" is an estimate]. Pending is used when a supplier has not filed (meeting L11). Wrong rejections happen (CL-21) | Advice only. There is no IMS screen (CL-16). The junior still clicks invoice by invoice on the portal. Actions after the 14th need a 2B recompute [verified SG-F9] | **[NOTHING]** on the action itself. Possibly **[SAVES]** a wrong reject, but the frequency is unmeasured |
| 14-19 | Duplicate payments | My GST-only trader clients send sales and purchase registers, rarely bank data [estimate] | **[NOTHING]** for most of my book (ASM-026 midfirm) |
| 18-20 | GSTR-3B. Liability auto-fills from GSTR-1 and cannot be edited (register F1). If a bill was dropped on the 11th, fix in GSTR-1A before 3B | AcctQAI does not prepare 3B (CL-16), and the checker does not cover GSTR-1A | **[UNDEFINED]**: does the checker read a GSTR-1A? The 3B lock is the strongest argument for the 11th-night check, and the product does not mention it |
| 20 | 3B filed | Health Check PDF under my firm's name | **[UNDEFINED]** whether a trader in Rajkot reads an English PDF. My clients get a WhatsApp voice note [estimate] |

**Summary of the walk.** Real minutes saved: the portal error report made readable (night 1), the pre-upload catch of known cancelled buyers (month 2 onward), short/wrong HSN and GSTIN typos (if the portal still drops them), and "in 2B not in books". Added steps: running the checker on every client on deadline night, exporting and uploading each ledger to the hosted app in the 2B week. Adds nothing: the cancellation-date judgement, the client phone call, the IMS clicks, duplicates for GST-only clients, 3B.

---

## 3. In the room: what a firm like mine would say

All of this is **simulated**. Each paragraph is a hypothesis; its test is the Q-SG number in brackets.

**Is the GSTR-1 hunt a pain worth paying for, or normal work?**
"It is normal work, 10 or 12 nights a year, on maybe 10 of my 150 clients. My senior knows which ones. It is ugly on the 10th, but I would not buy software for it. I would buy something that makes the 10th night shorter for the whole office." The pain is concentrated: few clients, one night a month. The product treats it as spread across all clients. (Q-SG-01, Q-SG-10, Q-SG-27)

**What would I pay per month, in total?**
"₹500 to ₹1,000 a month for everything, the whole office, all clients. ₹12,000 a year at most, and only after it worked on my own file in a real month. Not more than my Tally renewal." My GST software stack is ~₹15,500 a year [computed]; the playbook price is 1.6-6x that [computed]. Per-client pricing is a non-starter for me. A one-time fee might work better than a subscription, because that is how I bought my filing utility [verified SG-F12 shows a one-time install + small yearly update model]. (Q-SG-28, Q-SG-29)

**What do I fear about uploading client data?**
"My clients' sales register is their customer list. If it leaks, the client leaves and tells the market. The checker on my laptop is fine. Sending a ledger to a website run by one person I don't know: no, not unless my client says yes, and I will not ask my client for that. Also: I will never give my client's portal login to anyone." The local checker meets my fear. The hosted 2B module does not. (Q-SG-15, ASM-042 techfirm)

**Would I trust a checker built by a non-CA?**
"I don't care who wrote it. I care whether it agrees with the portal on my last rejected file. If it does, I trust it. If it is wrong once on a file I already know, I stop." Being open that the owner is an engineer is fine for me, as long as the tool never gives tax advice in its own voice. The IMS advice ("do not reject") is closer to advice than the GSTR-1 checks. (Q-SG-05, Q-SG-26)

**What do I want in the first 5 minutes of a demo?**
"Minute 1: you take my last month's rejected JSON and error report. Minute 2: you show me the bills the portal dropped, named, with rupees. Minute 3: you show it would have caught them before upload. Minute 4: you show it in Gujarati or Hindi, or at least in a way my junior can follow. Minute 5: you tell me the price for the whole office." No slides, no generated Ahmedabad firm, no "AI", no queries in plain English. (Q-SG-22, Q-SG-12)

**What would make me say no?**
- It needs me to tick 100 buyers' GSTIN status by hand every month (SG-F8). (Q-SG-07)
- Tally on my machine already flags cancelled GSTINs once I log in (SG-F2). (Q-SG-09)
- It asks me to upload a client ledger to a website. (Q-SG-15)
- It misses or mis-flags one bill on a file I already know. (Q-SG-05)
- The price is more than my Tally renewal, or per client. (Q-SG-28)
- The call comes on the 10th, 11th, 19th or 20th, or in December. (Q-SG-13)
- One more login that does not file. (Q-SG-23)

**"Everything in one tool" (CA1's objection, CL-23).**
For me "one tool" means the place where I file: Tally plus my filing utility. "Everything" means filing. AcctQAI will never file (owner decision), so it can never be my one tool. Putting the checker inside the web app ("one login", CL-29) does not answer me; it gives me a second login. The only answer I can see: the check lives **inside the step I already do** (drop the JSON here before you drop it in the offline tool), or inside Tally, or it is sold with something I already buy. "One place" for a small firm may mean "no new place". This is a hypothesis about what CA1 meant, not a fact; CA1 has not yet been asked what "everything" lists (register Q-041). (Q-SG-23, Q-SG-30)

**Cross-area challenges from my seat.**
- ASM-026 (midfirm): duplicate payments are irrelevant to a GST-only small firm with no bank data.
- ASM-061 (techfirm): "inside the app, one login" and "local, no upload" conflict. For me, local wins.
- ASM-022 (midfirm): the 2B attach bug means the 14th-20th part of the pitch cannot be self-served by any firm today.
- ASM-047 (techfirm): the playbook price is anchored on audit-tool market rates, not on what a GST-return firm pays for its stack.
- ASM-031 (notices): "do not reject in IMS" is advice; for most small firms deemed acceptance already applies [verified SG-F9], so it matters only to the minority who act.

---

## 4. Questions

One per assumption in my area (21), then extras. Each question is usable as-is in a conversation. "Who" is owner | stakeholder interview | web check | spike.

| ID | Question | Why it matters | Tests | Who |
|---|---|---|---|---|
| Q-SG-01 | "Pichhle 3 mahine mein kitne clients ka GSTR-1 upload ke baad total match nahi hua? Kaunse clients, trader ya manufacturer?" (In the last 3 months, how many clients' GSTR-1 totals did not tie after upload? Which kind?) | Counts the pain across a book, not "every time" on one kind of client | ASM-001; CL-18, CL-33 | stakeholder interview |
| Q-SG-02 | "Last time total nahi mila, portal ne kya dikhaya? 'Processed with error' aaya? Error report download kiya? Usme bill number tha?" | Public guides say the portal names failing records [verified SG-F1]. If it does for them, the checker only saves the wait and the read | ASM-002; CL-06 | stakeholder interview, plus see one screen |
| Q-SG-03 | "Error report kholte ho? Kaise padhte ho: Notepad, Excel, software? Kitna time lagta hai?" | If teams already read it in 10 minutes, the hunt is short. If they skip it and do trial-and-error, the pain is a habit, not a tool gap | ASM-003; CL-06, CL-41 | stakeholder interview |
| Q-SG-04 | Spike: on a test or own GSTIN, save a GSTR-1 draft with one HSN not in the master and one B2B line with a 2-digit HSN, through the offline tool. Record: dropped, warned, or blocked? | HSN validation was in warning mode [verified SG-F4]; current behaviour unknown. Half the GSTR-1 pitch depends on it | ASM-004; CL-06 | spike (owner) |
| Q-SG-05 | On the first real rejected file plus its error report: how many portal-rejected bills did the checker name before upload, how many did it miss, how many did it flag that the portal accepted? | 34/34 on generated data says nothing about the portal [measured]. One wrong flag on a known file ends trust | ASM-005; CL-03, CL-06 | spike on a real file |
| Q-SG-06 | Collect 3 real exports (Tally XML, offline-tool CSV, sales register Excel) from 3 different firms, scrubbed is fine. How many load with zero hand fixing? | Tally XML is beta. If the first load fails, there is no second meeting | ASM-006; CL-05 | spike (owner, after the broken-file ask, playbook L38-46) |
| Q-SG-07 | "Buyers ka GSTIN cancelled hai ya nahi, kaise pata karte ho? Har mahine check karte ho? Kitne buyers, kitna time?" | The checker catches cancelled buyers only when marked or learned [measured SG-F8]. If the firm must look them up anyway, the checker saves little on CA1's pain #2 | ASM-007; CL-06 | stakeholder interview |
| Q-SG-08 | "Is client ke pichhle 3 mahine ke GSTR-1 mein kaunse rates aaye: 5, 18, 40, 12, 3, nil? Purane rate ke credit notes kitne?" | Demo data is 5/18 only; real files carry other rates [verified register F3] | ASM-008; CL-46, CL-35 | stakeholder interview, or read from a real file |
| Q-SG-09 | "Galat HSN ya cancelled GSTIN kab pakadna chahoge: Tally mein entry ke waqt, ya upload se pehle? Tally ka 'Validate GSTIN' (F6) use karte ho? Login karke?" | CA1 asked for entry-time; Tally Prime offers bulk validation for logged-in users [verified SG-F2] | ASM-009; CL-06, CL-41 | stakeholder interview |
| Q-SG-10 | "Last time total nahi mila, theek karne mein kitne minute lage? Kis ne kiya: aap, senior, ya junior? Raat ko kitne baje tak?" | On staff cost alone the saving is about 1x a ₹1,000/month price [computed]. Minutes, role and time of night decide whether it is a purchase | ASM-010; CL-33 | stakeholder interview |
| Q-SG-11 | "Ek trader client ke mahine ke kaam mein: bill entry kitne ghante, checking kitne ghante, filing kitne ghante? Last month ka, 'usually' nahi." | If entry dominates, the honest answer leads to OCR, which is not built and is a "new direction" under the verdict rules | ASM-011; CL-20, CL-37 | stakeholder interview |
| Q-SG-12 | "Aapke juniors software kis bhasha mein chalate hain? Client ko report kis bhasha mein jaati hai: Gujarati, Hindi, English, ya WhatsApp voice note?" | There is no Gujarati; the checker screens are English; the query feature is not the checker | ASM-012; CL-45 | stakeholder interview |
| Q-SG-13 | Track: of the next 10 asks, how many give a slot within 7 days, and which dates they refuse (11th, 20th, 31 Dec)? | December is GSTR-9 month; interview slots shrink around due dates | ASM-013; CL-24 | owner (log) |
| Q-SG-14 | How many CA asks were sent between 22 Nov and 16 Dec, through which channel, and how many replied? | 1 interview in ~4 weeks vs 9 more needed in 74 days [computed register F4] | ASM-014; CL-24 | owner |
| Q-SG-15 | "Teen option: (a) aap khud apne laptop pe chalao, (b) main aapke office aake aapke saamne chalaun, (c) aap file bhejo. Kaunsa theek hai, kaunsa bilkul nahi? Client se poochna padega?" | "Run it for them" needs the file to leave the office; my persona refuses (c) | ASM-015; CL-27, CL-39 | stakeholder interview |
| Q-SG-16 | After the first real run, watch: does the firm run it again before the next 11th without a reminder? On how many clients? | The verdict's "use" means twice, unprompted (verdict L21) | ASM-016; CL-03, CL-32 | owner (observe, do not ask) |
| Q-SG-17 | The owner writes: hours a week free until 28 Feb, and hours spent on one hand-run client month (export, run, verify, write up). | Interviews, hand-runs and verification compete for the same hours | ASM-050; CL-24, CL-27, CL-39 | owner |
| Q-SG-18 | Of all replies so far, how many came after the Hindi deck or field note was sent vs a plain message? Is the field note in Gujarati or Hindi? | The field note is English and addressed to a content creator; it may not reach a Tier-2 proprietor | ASM-054; CL-25 | owner |
| Q-SG-19 | After the demo: "Isme kuch nakli laga? Aapke clients jaisa laga?" | The demo book is 6/8 above ₹5 crore [computed SG-F6]; a small firm's book is not | ASM-058; CL-35 | stakeholder interview |
| Q-SG-20 | "Aapke GST clients mein kitne monthly, kitne quarterly (QRMP)? Quarterly wale IFF bharte hain?" | QRMP is open up to ₹5 crore [verified SG-F5]. Monthly use may be impossible for most of a small firm's book | ASM-060; CL-32, CL-46 | stakeholder interview |
| Q-SG-21 | "Upload ke baad bill drop ho jaaye toh kya karte ho: same din dobara upload, ya agle mahine GSTR-1A? 3B lock ke baad kya badla?" | 3B now follows GSTR-1 [verified register F1]. If firms fix in 1A calmly, the 10th-night pain is smaller | ASM-063; CL-33 | stakeholder interview |
| Q-SG-22 | Before a demo, ask: "Pichhle mahine ki rejected JSON aur error report le aaiye, usi pe dikhaunga." Count: how many firms bring a real file vs only watch the demo? | Tests whether "your own file" converts better than generated data | CL-35, ASM-058, ASM-005 | owner (log) |
| Q-SG-23 | "'Ek tool mein sab' se aapka matlab kya hai? Kaunse kaam? Filing bhi?" Then: "Agar ye check aapke offline tool / Tally ke step ke andar hi ho jaaye, nayi website nahi, toh?" | AcctQAI never files, so it cannot be "one tool" if one tool means filing | ASM-041 (techfirm); CL-23, CL-29 | stakeholder interview |
| Q-SG-24 | "IMS mein kitne clients ke liye aap khud accept/reject/pending karte ho? Baaki 'no action' pe chhod dete ho?" | No action means deemed accepted [verified SG-F9]; IMS advice only matters where the firm acts | ASM-031 (notices); CL-09 | stakeholder interview |
| Q-SG-25 | The owner states: for the "move to B2C" fix, who decides the cancellation date is before the invoice date, and from which source? Can a non-CA verify it? | The checker defers this to the CA (core.js L142). Hand-running a firm's month puts the owner in that seat | ASM-051 (notices); CL-39 | owner |
| Q-SG-26 | "Software kisne banaya, CA ne ya engineer ne, farak padta hai? Kis cheez se bharosa hoga: aapki file pe portal se match, kisi CA ka review, ICAI branch pe demo?" | Tests whether trust comes from credentials or from matching the portal | CL-03, CL-06 | stakeholder interview |
| Q-SG-27 | "10 tareekh ki raat team kitne baje tak rukti hai? Ek client atak jaaye toh baaki clients ka kya hota hai?" | The real cost may be the queue on the deadline night, not one client's minutes; nobody has measured it | ASM-010, ASM-018 (midfirm); CL-33 | stakeholder interview |
| Q-SG-28 | "Abhi software pe saal ka kitna jaata hai? Tally, filing software, aur kuch?" then "Is kaam ke liye poore office ka, mahine ka, kitna theek lagega: 500, 1,000, 2,000?" | My stack is ~₹15,500/yr [computed]; the playbook price is 1.6-6x that [computed] | ASM-047, ASM-048 (techfirm); CL-40 | stakeholder interview |
| Q-SG-29 | "Ek baar ka paisa aur thoda saalana update, ya har mahine subscription: kya pasand hai?" | Desktop GST utilities sell one-time + yearly update [verified SG-F12]. Subscription may itself be the objection | ASM-047 (techfirm) | stakeholder interview |
| Q-SG-30 | "Aap kis software vendor ko bole the ye upload problem theek karne ko? Unhone kya kaha?" | CA1's "nobody fixed it" (CL-22) is hearsay. If the vendor is Tally and the fix shipped in Release 5.0 (SG-F2), the gap may be adoption, not software | ASM-039, ASM-046 (techfirm); CL-22 | stakeholder interview (CA1) |
| Q-SG-31 | Spike: in a 6-person office, open the checker on 2 laptops. Does a buyer learned as cancelled on laptop A show on laptop B? | Memory is per browser [measured SG-F8]; the month-2 saving depends on the same machine being used | CL-06, ASM-016 | spike (owner) |
| Q-SG-32 | Spike: does the checker read a GSTR-1A, and does it say "fix in 1A before 3B" when a bill was dropped after filing? | The 3B lock [verified register F1] is the strongest reason for the check and the product does not mention it | ASM-063; CL-06 | spike (owner) |
| Q-SG-33 | "Diwali ya kisi chhutti ke hafte mein due date aaye toh kya karte ho? Client phone uthata hai?" | The October 2026 deadline fell in Diwali week [verified SG-F7]; the "call the client" step fails exactly when the tool is needed | CL-46; ASM-010 | stakeholder interview |

**Coverage check.** ASM-001 to ASM-016 → Q-SG-01 to Q-SG-16. ASM-050 → Q-SG-17. ASM-054 → Q-SG-18. ASM-058 → Q-SG-19. ASM-060 → Q-SG-20. ASM-063 → Q-SG-21. All 21 assumptions in my area have a question [computed: 16 + 5 = 21]. Extras Q-SG-22 to Q-SG-33 (12).

**The three questions I would ask first** (persona's view, hypothesis): Q-SG-02 (does the portal already name the bills for them), Q-SG-07 (how they learn cancelled status today), Q-SG-28 (what they pay for their whole stack). If the portal names the bills, Tally flags cancelled buyers, and the stack costs ~₹15k a year, the GSTR-1 lead pitch has to change before anything else is built.
