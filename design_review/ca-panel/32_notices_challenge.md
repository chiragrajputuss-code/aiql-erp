# 32 Notices critic: round c) challenge

Role: young CA in GST notices, litigation and advisory (simulated). Written 2026-12-16. Reads: `00_subject.md`, `01_register.md`, `30_notices_questions.md`, `31_notices_answers.md`, `demo-firm/README.md`, and a read-only look at the code the author cited. Nothing run, nothing changed, nothing built.

**SIMULATION WARNING.** I am a simulated persona, not a real CA. Every "a CA would" below is a hypothesis to test in a real interview. The only customer evidence is one interview (CA1). Nothing in this file is a reason to build.

**Tags.** [measured] = measured facts given to the panel. [verified] = checked on the web, URL given. [computed] = arithmetic shown. [estimate] = a labelled guess. [claim] = from the subject, baseline or round b), not verified. [code-read] = seen in the repo source, not run.

**Stance.** Every answer in `31` is treated as wrong until checked. I re-read every file and line the author cited. Most citations hold. The biggest problem is one the author half-found and then under-scoped: the "habitual late filer" finding (R4, Q-NL-02). Its wording is the smaller part. The counting under it is wrong, and the fix the author proposes would print a wrong number in a better sentence.

---

## 0. Facts I checked in this round

| # | Fact | Tag | Source | What it changes |
|---|---|---|---|---|
| V1 | `observations` in the late-filer rule is the number of **2B records (invoices)** for that supplier with a filing date, not the number of periods: `dated = group.filter(...)`, `observations = dated.length`, where `group` is all rows for one supplier across the trailing window | [code-read] `packages/doc-parsers/src/gstr-2b/filing-behaviour.ts` L72-75, L82-89 | R4 says "late in all, or at least 60%, of observed **periods**". That is wrong. Two late invoices in one single month make a supplier "habitual_late" |
| V2 | The text shown to the CA says "filed GSTR-1 after the 11th in X of the last Y **periods** observed", using the record counts from V1 | [code-read] same file L99-101 | The finding misstates its own evidence. The author's K1 rewording ("late in X of Y months") keeps the wrong Y |
| V3 | "Late" is decided by day of month only: `d.getDate() > 11`. The month is ignored | [code-read] same file L48-50 | A supplier who files on the 5th, two months late, counts as "on time". A supplier who files on the 12th of the right month counts as "late" |
| V4 | 2B windows: monthly filers, 00:00 on the 12th of the month to 23:59 on the 11th of the next month. Quarterly (QRMP/IFF) filers: the 14th to the 13th | [verified] https://tutorial.gst.gov.in/userguide/returns/FAQ_gstr2b.htm | The 11th is right for monthly suppliers. For QRMP suppliers, filing on the 12th or 13th is on time and lands in the current 2B, yet V3 marks it late. And a QRMP supplier not using IFF reports a month-1 invoice only at quarter end, so "expected next period" can be two periods out |
| V5 | From 1 Jan 2022, Section 16(2)(aa) and the substituted Rule 36(4): ITC is allowed only if the invoice is reflected in the recipient's GSTR-2B. Credit not in this period's 2B can be taken in a later period | [verified] https://www.gstcouncil.gov.in/sites/default/files/2024-06/circular-cgst-193.pdf ; https://cleartax.in/s/gst-section-162aa-avail-itc | "Not at risk, no action needed yet" leaves out the one action that matters at filing time: do not claim this credit in this month's 3B. If it is claimed from books, that is the 2B vs 3B gap behind DRC-01C (N6) |
| V6 | The late-filer finding (GST-ITC-006) sets `impactRs: 0` on purpose, so its amount is kept out of the practice-wide "at risk" total. The action text is "No action needed yet ... Do not reject in IMS". `owner: "Finance Manager"` | [code-read] `packages/investigation-engine/src/investigations/gst-vendor-itc.ts` L123-131 | The practice page and PDF total understate rupees whose credit is not available this month (V5) |
| V7 | Late-filer lookup is by the ledger party name against the 2B trade name (GSTIN passed as null) | [code-read] `gst-vendor-itc.ts` L308-313; `filing-behaviour.ts` L127-143 | On real books, names rarely match exactly, so the softening may seldom fire. That errs to "at risk", which is the safe side, but the demo's late-filer story may not show up on a real file |
| V8 | `GROQ_API_KEY` is read by the investigation LLM function and also by the query engine (`packages/query-engine/src/llm-router.ts`, `llm-providers/groq.ts`) and the close engine | [code-read] grep | The author's K4 option (a), "switch off the investigation LLM for pilots, costs Rs 0", also switches off Groq for the Hindi query feature. It is not free of side effects |
| V9 | Masking: the tokeniser strips GSTINs, PAN and other IDs, and masks names and amounts before the call (`packages/tokeniser/src/pii-stripper.ts` L19-21; `safe-llm.ts` header) | [code-read], not tested | Supports "masked text" in the K4 option (b) sentence. Not a test of completeness |
| V10 | Deletion: an org ADMIN can delete a connection (`apps/web/src/app/api/internal/connections/[id]/route.ts` L20-38). `VendorComplianceRecord` and connection-linked `InvestigationRun` rows cascade. `InvestigationRun.connectionId` is optional, so org-level runs cascade only when the whole org is deleted. CLAUDE.md principle 7: findings are "superseded, never deleted" | [code-read] `schema.prisma` L383-386, L416-426, L474 | The author's consent line "kept until you delete them" (Q-NL-28 option A) promises a deletion path that is only partly there, and that I have not seen in the UI |
| V11 | Section 50(3): 18% interest applies to ITC wrongly availed **and utilised**. Circular 192/04/2023: no interest if the electronic credit ledger never fell below the wrongly availed amount between availment and reversal | [verified] https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/acts/2017_CGST_act/active/chapter10/section50_v1.00.html ; https://www.gstcouncil.gov.in/sites/default/files/2024-06/circular-cgst-192.pdf | R7's arithmetic holds, but Rs 2.34 lakh is an upper bound only, not an expected figure |
| V12 | Gen GST's 3B vs 2B difference report: monthly to yearly views, original or original plus amendments. The page does not mention party-wise or invoice-wise breakdown or Excel export | [verified] https://blog.saginfotech.com/reconcile-gstr-2b-gstr-3b-data-gen-gst-software | R3 holds as written |
| V13 | GSTR-9 for FY 2025-26 is due 31 Dec 2026, with no extension notified as of early Dec 2026. ITC cut-off for FY 2025-26 was 30 Nov 2026 | [verified] https://www.taxmann.com/post/blog/gstr-9-due-date ; https://www.caclubindia.com/articles/gstr9-due-date-for-fy-202526-latest-update-56584.asp | Confirms register F5. Q-NL-16 timing (1-3 Jan) holds unless an extension lands in the next 15 days |
| V14 | ICAI's revised Code of Ethics (13th edition) applies from 1 Apr 2026. The author's Q-NL-24 sources are the older designation advisories. No ICAI text found on CAs endorsing third-party software | [verified] https://icai.org/post/revised-code-of-ethics-13th-edition ; https://icai.org/post/use-of-designation-chartered-accountant-or-prefix-ca-by-members | Q-NL-24 stays unsourced. The right document to read is the 13th edition, not the 2022 advisory |
| V15 | R1 (PDF-only export), R2 (3B parser has total ITC by tax head, no Table 4(A) split), R6 (`VendorComplianceRecord` holds vendor name, GSTIN, period, amounts and "must outlive" the 90-day tables) | [code-read] export route L127-131; `gstr-3b/parser.ts` L22-30; `schema.prisma` L379-396 | All three hold as the author stated them |

Arithmetic re-checked: Mar 2024 to Dec 2026 = 9 + 12 + 12 = 33 months [computed]. Oct 2023 to Dec 2026 = 36 + 2 = 38 months [computed]. 4,10,000 x 18% = 73,800; 73,800 x 38 / 12 = 2,33,700 [computed]. All match.

---

## 1. Challenge, question by question

### Q-NL-01. Share of findings accepted on the first 5 real client months
- **Check.** The author's answer is a TEST with a pass bar (80% correct, 0 wrong with a rupee figure, at most 30% useless). The test design holds. The pass bar is [estimate] and the author says so.
- **Hole.** "First 5 real client months" against 0 real files [measured] and 74 days to the verdict [computed, register F4]. The bar may never be reached before 28 Feb. There is no interim rule for the first single month (F09). Also, V1 to V3 mean one finding type is wrong by construction; a 5-month test would find that late and on a real client.
- **Status: OPEN, major.** Closes when the owner writes the bar down before the first run, adds a first-month rule (any "wrong" with a rupee figure stops the next run until fixed), and fixes or disables GST-ITC-006 first (F01).

### Q-NL-02. "Keep pending": who carries the blame, and the late-filer hit rate
- **Check.** R4's citation is right for the title and action text. R4's description of the rule is **contradicted**: it counts invoices, not periods (V1). The text shown to the CA says "periods" (V2). Day-of-month logic ignores the month and the QRMP window (V3, V4). The action leaves out "do not claim in this month's 3B" (V5). The rupees are kept out of the at-risk total (V6).
- **Author's fix (K1) is not enough.** "Likely late filer (late in X of Y months)" prints the same wrong Y. A copy edit cannot fix a counting error.
- **Status: OPEN, blocker** for any real-file run that includes the 2B half. Not a blocker for the GSTR-1 checker. Closes when: the owner decides between (a) fixing the count to distinct filing periods (`supprd`) and the late test to "filed after the 2B window for that period", or (b) switching GST-ITC-006 off for pilots, so every gap shows as "not in 2B, at risk". Then a spike on generated data with three planted suppliers (two late invoices in one month, a QRMP filer on the 13th, a supplier two months late filing on the 5th) shows the right label for each. The blame half stays an interview question (Q-NL-02 as written). See F01, F02, F03.

### Q-NL-03. How is 17(5) caught today; would a CA send a report saying "not checked"?
- **Check.** Code citation holds: GST-ITC-004 reads only 2B's own ineligible flag, not expense heads [code-read, `gst-vendor-itc.ts` L146-178]. 0 of 2 [measured]. K3 (add "Not checked: 17(5); duplicates as month total only") is a sound zero-build change.
- **Hole.** K3 is marked "owner decision on copy", with no date. The Health Check PDF goes out under the CA firm's name (subject L16). A report without the line is the liability the author conceded.
- **Status: OPEN, major.** Closes when the line is in the PDF and the demo script before the next demo, and when 3 real CAs have answered the question as written.

### Q-NL-04. Is the bill entered twice inside the 18/18?
- **Check.** R5's arithmetic holds: 34 + 18 + 2 = 54 [computed from measured]. The conclusion "so it is inside the 18" depends on no problem being counted in two places. The README lists other planted items (hotel bills where "credit not available", a consignment billed but never received, a cloud bill never booked) that must also sit in the 18 [claim, `demo-firm/README.md` L28-34]. I did not open the answer key; the panel was told not to look for the source of the measured facts.
- **Status: OPEN, major** (the "18 of 18" headline is in the pitch). Closes when the owner writes one line in the register: which module the double entry is assigned to and whether "caught" means named. Until then, demo wording is "18 checkable problems found; one of them (a bill entered twice) only as a month total".

### Q-NL-05. Last notice: hours on data vs hours on law
- **Check.** EXTERNAL INPUT, correctly left UNSOURCED. The threshold (2 of 3 CAs, data at least half and at least 3 hours) is [estimate] and fixed before asking, which is right.
- **Hole.** The next 3 interviews are filing CAs. Some will say "notices go to a specialist". Then the answer is "no data", not "no pain". Log that separately.
- **Status: OPEN, major** (decides whether notices ever enter the plan). Closes with 3 real answers, counting "sends notices out" as its own outcome.

### Q-NL-06. Would the evidence table go into an annexure?
- **Check.** R1 confirmed: PDF only (V15). Plan to show one generated finding and log the answer holds.
- **Status: OPEN, minor.** Closes with 1 notice CA's answer.

### Q-NL-07. Which number would you trust: 2B finding or Hindi query answer?
- **Check.** The author says a "no AI anywhere in findings" mode is a setting (unset `GROQ_API_KEY`). True for findings; it also turns off Groq for queries (V8). Owner then has to say in the demo which feature uses an LLM and which does not. That is fine and arguably helps the "computed" story.
- **Status: OPEN, minor.** Closes with 3 real answers. Tied to F05.

### Q-NL-08. What a CA does before showing client data to an outsider
- **Check.** EXTERNAL INPUT; the "do not draft an NDA before 2 CAs ask" rule is reasonable for cash and time.
- **Hole.** The plan's real-file step (subject L41-42) comes before 2 CAs have answered. If the first firm asks for an NDA on the spot, the owner has nothing. A one-page draft costs about 1-2 hours [estimate, author's figure].
- **Status: OPEN, major.** Closes when asked before any "run it for them" offer, and when the owner decides whether a draft is ready before the first real-file meeting.

### Q-NL-09. Who chases the supplier; who asks for a ledger confirmation
- **Check.** Code citation holds: action text and `owner: "Finance Manager"` (V6; `gst-vendor-itc.ts` L75-76, L131, L165). K7 "no rewrite until interviews say" is fine for the follow-up wording.
- **Hole.** "Finance Manager" appears as the owner of every finding in a tool sold to CA firms. That is not about who chases suppliers; it is about who the tool thinks its user is. A CA reading it may conclude the tool was built for businesses, which brushes against the "never bypass CAs" rule.
- **Status: OPEN, minor.** Closes with 3 answers; separately the owner decides the owner label (F-none; folded here).

### Q-NL-10. A friendly CA checks the owner's verification of 2 real months
- **Check.** EXTERNAL INPUT; pass bar [estimate].
- **Hole.** A second CA seeing a pilot firm's client findings is a disclosure of that firm's client data to a third party. It needs the pilot firm's consent, which is the same question as Q-NL-08. Paying their rate draws on little cash (context). A cheaper route: the pilot firm's own CA ticks the Q-NL-01 log, which is the check that matters and costs nothing extra. See F06.
- **Status: OPEN, major.** Closes when the owner picks the route and, if it is a second CA, the pilot firm agrees in writing.

### Q-NL-11. Every panel item carries a real-interview question and a date
- **Check.** OWNER DECISION, options laid out, recommendation A. Holds.
- **Status: OPEN, owner decision (minor).** Closes at the 20 Dec Sunday review with the count.

### Q-NL-12. Cold vs warm interviews
- **Check.** TEST, Rs 0, pass bar at least 2 of 5 cold. Holds.
- **Status: OPEN, minor.** Closes with the next 5 interviews logged.

### Q-NL-13. Notices in 12 months, by type
- **Check.** EXTERNAL INPUT, logged per 100 clients. Holds.
- **Status: OPEN, major** (bundled with Q-NL-05). Closes with 3 answers.

### Q-NL-14. Fee per reply; would halving data work change fee or volume?
- **Check.** UNSOURCED, correctly. Asked of notice CAs only.
- **Status: OPEN, minor.** No notice CA is in the pipeline [claim, pain-log has one filing CA]. Closes with 1-2 notice CA answers.

### Q-NL-15. Where old books are, and how many days to get them
- **Check.** EXTERNAL INPUT. Holds.
- **Status: OPEN, minor.** Closes with 3 answers.

### Q-NL-16. Same Excel for Table 8 and a 2B vs 3B notice?
- **Check.** Timing 1-3 Jan 2027 holds if no extension (V13). GSTR-1 for December is due 11 Jan, so the "quiet" window is about a week [estimate].
- **Status: OPEN, minor.** Closes with 3 answers.

### Q-NL-17. Do notice tools already build the annexure?
- **Check.** Gen GST part verified again (V12). Zoho DRC-01C page exists, not read. The four drafting tools: unchecked.
- **Status: OPEN, minor.** Closes with the 2-hour desk read. Not urgent while notices are out of scope.

### Q-NL-18. 19 months of 2B for one client through the app; CSV export
- **Check.** The author predicts failure from code: single `ctx.period` (`gst-vendor-itc.ts` L297-301), 6-month trailing window (L294, `context-resolver.ts` L254-300, ambiguous months skipped), PDF export only. I confirm all three [code-read].
- **Status: CLOSED.** It holds that the app cannot produce a notice-length window or a spreadsheet today; the spike would only confirm it. Reopen only if Q-NL-05 and Q-NL-13 show the pain in 2+ firms.

### Q-NL-19. External calls during a 2B investigation
- **Check.** Groq endpoint and fallback confirmed (V8, `llm-fn.ts` L11-15). Groq data statements cited by the author: one is Groq's own page, two are third-party; acceptable as labelled.
- **Hole.** K4 option (a) "costs Rs 0, nothing leaves AWS Mumbai during a 2B run" is **contradicted in part**: unsetting the shared key also turns off Groq for queries (V8), and other outbound calls (email, error tracking, analytics, fonts) are still unlisted, as the author admits. "Nothing leaves" is not yet a sourced claim.
- **Status: OPEN, major.** Closes when the owner lists every outbound host from one investigation run (network log on production, or a code grep of `fetch` and SDK clients) and chooses between a separate flag for the investigation LLM, or stating the US provider in one plain line. See F05.

### Q-NL-20. Wrong rejects and wrong accepts in IMS
- **Check.** EXTERNAL INPUT; "not counted" logged as a finding. Holds.
- **Status: OPEN, major** (it is the only measure of CA1's IMS pain). Closes with 3 answers.

### Q-NL-21. Late-filer hit rate on real 2B history
- **Check.** TEST design: 6 months of real 2B, on the owner's laptop with the CA present.
- **Holes.** (i) Running the hosted app's engine on the owner's laptop still puts client data in the owner's custody; it is not "nothing uploaded" in the sense the firm means. (ii) The 2B file already carries the supplier filing date and period (`filing-behaviour.ts` L3-5 comment), so the hit rate can be computed from the firm's own 2B files in a spreadsheet, on the CA's machine, with no app at all. (iii) With V1 unfixed, the test would measure a rule that does not do what it says. See F08.
- **Status: OPEN, major.** Closes after F01 is decided, with the spreadsheet version run on the CA's machine, and the 90% bar written down first.

### Q-NL-22. "If your client had this report in 2024, would this notice have come?"
- **Check.** EXTERNAL INPUT. It is the only test of section 3 of `30`, which is all [estimate]. Holds.
- **Status: OPEN, minor.** Closes with 1 real past notice, names hidden.

### Q-NL-23. Do notice CAs give more introductions?
- **Check.** TEST, Rs 0. Baseline 0 filing-CA intros [claim]. Holds.
- **Status: OPEN, minor.** No notice CA is in the pipeline yet, so the comparison has one side.

### Q-NL-24. ICAI rules on a CA recommending software
- **Check.** The author searched the older designation advisories. The 13th edition Code of Ethics, in force from 1 Apr 2026, is the current text (V14). Nothing specific found either way.
- **Status: OPEN, minor.** Closes when someone reads the 13th edition's advertising and solicitation sections, or a creator CA answers. The interim rule (no endorsement asks, no payment for mentions) holds.

### Q-NL-25. How a CA judges new software from a peer
- **Status: OPEN, minor.** Closes with 3 answers.

### Q-NL-26. What would make you warn others off?
- **Check.** The author's "known risks to fix regardless" list leaves out the counting error (V1-V3) and the 3B claim point (V5).
- **Status: OPEN, major.** Closes with 3 answers plus the owner's fix list extended with F01-F03.

### Q-NL-27. Field note: what felt true, what felt like marketing
- **Check.** K6 moves question A into the interview. Holds.
- **Status: OPEN, minor.** Closes with answers from everyone who got the note.

### Q-NL-28. Keeping findings for a notice 2-3 years away
- **Check.** R6 confirmed (V15): vendor names, GSTINs, periods and amounts outlive the 90-day tables. The subject's "uploaded tables are deleted after 90 days" is true and incomplete.
- **Hole.** Option A's line, "Findings ... are kept until you delete them", promises a deletion the product only partly offers (V10): connection delete is an ADMIN route that cascades to connection-linked runs and vendor records, org-level runs do not cascade, and principle 7 says findings are never deleted. A consent line that promises a deletion that does not happen is worse than no line. See F07.
- **Status: OPEN, blocker** for the first real upload into the hosted app (owner rule: never stored without explicit consent). Not a blocker for the local GSTR-1 checker. Closes when the owner runs "delete this client" end to end on the demo account and then queries for any remaining vendor name, GSTIN or evidence row, and the consent line says exactly what survives.

### Q-NL-29. DRC-01C experience
- **Status: OPEN, minor.** Closes with 3 answers. V5 adds a reason to ask: a firm that claims ITC from books, not from 2B, is the firm that gets DRC-01C.

### Q-NL-30. Which 3B total the officer compared
- **Status: OPEN, minor.** Notice CAs only. R2 confirmed: no Table 4(A) split exists.

---

## 2. Challenge to the author's corrections and concessions

| Item | Verdict | Why |
|---|---|---|
| R1 export is PDF only | holds | V15 |
| R2 3B parser has no 4(A) split | holds | V15 |
| R3 Gen GST has a 3B vs 2B report | holds | V12 |
| R4 late-filer rule "of observed periods" | **contradicted** | Counts invoices, not periods (V1); day-only test (V3) |
| R5 double entry is inside the 18 | unsourced | Arithmetic holds; assignment unverified (Q-NL-04) |
| R6 row-level data outlives 90 days | holds | V15 |
| R7 interest arithmetic | holds, as an upper bound | V11 |
| K1 reword the late-filer title | **contradicted as sufficient** | New text keeps the wrong count (V2) |
| K2 "17 named, 1 as a month total" | owner decision, pending Q-NL-04 | |
| K3 "Not checked" lines | holds; needs a date | |
| K4 option (a) "Rs 0" | **contradicted in part** | Shared key turns off query LLM (V8); other outbound calls unlisted |
| K5 consent line | holds in intent; wording **unsourced** | "Until you delete them" not backed by a working delete (V10) |
| K6 notice block in interviews | holds | Adds about 6 minutes; see F10 |
| K7 no follow-up rewrite yet | holds | "Finance Manager" label is a separate point (Q-NL-09) |
| "Not conceded: building for notices now" | holds | I agree. Nothing for notices until 2+ real firms put it above GSTR-1 |

---

## 3. New holes: follow-up questions

| # | Question (usable as-is) | Why | Tests | Who | Severity |
|---|---|---|---|---|---|
| Q-NL-F01 | Owner: before any real client's 2B is run, will "habitual late" count distinct filing periods (from `supprd`), or will GST-ITC-006 be switched off for pilots so every gap shows as "at risk"? | Today 2 late invoices in one month print "late in 2 of the last 2 periods" (V1, V2). One misstated line in front of a CA is the trust failure the playbook warns about | CL-43, ASM-031, R4, K1 | owner decision + spike on generated data | blocker (2B half of a real-file run) |
| Q-NL-F02 | Spike on generated data: plant a QRMP supplier filing IFF on the 13th, and a monthly supplier filing two months late on the 5th. What label does each get? | Day-only test (V3) vs the 2B windows (V4): the first is wrongly "late", the second wrongly "on time" | CL-43, ASM-031, ASM-030 | spike | major |
| Q-NL-F03 | To a CA: "Is mahine ke 3B mein ITC books se lete ho ya 2B se? Jo bill 2B mein nahi aaya, uska ITC is mahine lete ho?" And owner: should the late-filer action say "do not claim in this month's 3B; claim when it appears in 2B"? | Section 16(2)(aa) [verified V5]. "Not at risk, no action" plus a books-based 3B is the DRC-01C path. The amount is also kept out of the at-risk total (V6) | CL-43, ASM-031, ASM-034 | stakeholder interview + owner decision | major |
| Q-NL-F04 | On the first real 2B run: how many suppliers matched a late-filer profile by name, out of how many late suppliers? | Lookup is by ledger name vs 2B trade name (V7). The demo's late-filer story may not appear on real books | ASM-005, ASM-030, ASM-058 | spike on first real file | minor |
| Q-NL-F05 | Owner lists every outbound host one investigation run calls on production (network log or code grep). Then: separate flag for the investigation LLM, or one plain line naming the US provider? | K4 (a) also turns off the query LLM (V8); "nothing leaves AWS Mumbai" is not yet sourced | ASM-043, CL-15, K4 | owner + spike | major |
| Q-NL-F06 | To the pilot firm: "Aapke client ki findings ek doosre CA ko dikha sakte hain verification ke liye, ya sirf aap dekhoge?" Owner: is the pilot firm's own tick log (Q-NL-01) enough instead? | Q-NL-10 discloses one firm's client data to another CA and costs cash | ASM-051, ASM-037, Q-NL-10 | stakeholder interview + owner decision | major |
| Q-NL-F07 | Spike on the demo account: delete one client the way a firm would, then search the database for that client's vendor names, GSTINs and evidence rows. What is left? | The proposed consent line promises deletion; code shows partial cascade and "never deleted" findings (V10) | ASM-044, CL-48, Q-NL-28 | spike | blocker (first hosted real upload) |
| Q-NL-F08 | Can the late-filer hit rate be computed from the firm's own 2B files in a spreadsheet, on the CA's machine, using the supplier filing date and period columns, with no app? | Avoids moving client data to the owner's machine; tests the rule as it should be, not as coded | ASM-031, ASM-059, Q-NL-21 | spike (owner, 1-2 h [estimate]) | minor |
| Q-NL-F09 | Owner: what is the rule after the **first** real client month? Suggested: any wrong finding with a rupee figure stops further real runs until fixed | 5 client months may not happen by 28 Feb [computed F4: 74 days] | ASM-030, Q-NL-01 | owner decision | minor |
| Q-NL-F10 | Owner: the interview is now hours walk + notice block (6 min) + IMS block (6 min) + 15-min demo. If a CA gives only 20 minutes, which part is dropped? | ASM-013 assumed 20 + 15 minutes; the blocks were added on top [estimate] | ASM-013, K6 | owner decision | minor |
| Q-NL-F11 | Owner: should the late-filer and not-filed findings name "Finance Manager" as owner in a tool sold to CA firms, or the CA team? Ask one CA how it reads | The tool's stated user conflicts with "the CA firm's tool" positioning | CL-02, ASM-038 | owner decision + stakeholder interview | minor |

---

## 4. Question table

| ID | Status | Severity | Who can answer | Needed to close |
|---|---|---|---|---|
| Q-NL-01 | OPEN | major | stakeholder + owner log | Written bar; first-month rule (F09); F01 first |
| Q-NL-02 | OPEN | blocker (2B real run) | owner + spike + interview | F01 decision, F02 spike, blame question asked |
| Q-NL-03 | OPEN | major | stakeholder + owner | "Not checked" line in PDF and demo; 3 answers |
| Q-NL-04 | OPEN | major | owner | One line: module and named/unnamed |
| Q-NL-05 | OPEN | major | stakeholder | 3 answers; "sends notices out" logged |
| Q-NL-06 | OPEN | minor | stakeholder | 1 notice CA answer |
| Q-NL-07 | OPEN | minor | stakeholder | 3 answers; F05 |
| Q-NL-08 | OPEN | major | stakeholder + owner | Asked before any run offer; NDA decision |
| Q-NL-09 | OPEN | minor | stakeholder | 3 answers; F11 |
| Q-NL-10 | OPEN | major | owner + stakeholder | Route chosen (F06); consent if second CA |
| Q-NL-11 | OPEN | minor (owner decision) | owner | Rule chosen, counted 20 Dec |
| Q-NL-12 | OPEN | minor | owner log | Next 5 interviews tagged |
| Q-NL-13 | OPEN | major | stakeholder | 3 answers |
| Q-NL-14 | OPEN | minor | stakeholder (notice CA) | 1-2 answers |
| Q-NL-15 | OPEN | minor | stakeholder | 3 answers |
| Q-NL-16 | OPEN | minor | stakeholder | 3 answers, early Jan |
| Q-NL-17 | OPEN | minor | web check | 2-hour desk read |
| Q-NL-18 | CLOSED | n/a | code-read | Done: not possible today; reopen only on notice evidence |
| Q-NL-19 | OPEN | major | owner + spike | Outbound host list; F05 choice |
| Q-NL-20 | OPEN | major | stakeholder | 3 answers |
| Q-NL-21 | OPEN | major | spike | F01 decided; F08 spreadsheet run; bar first |
| Q-NL-22 | OPEN | minor | stakeholder | 1 real past notice |
| Q-NL-23 | OPEN | minor | owner log | Notice CA conversations exist |
| Q-NL-24 | OPEN | minor | web check / stakeholder | Read 13th edition Code of Ethics |
| Q-NL-25 | OPEN | minor | stakeholder | 3 answers |
| Q-NL-26 | OPEN | major | stakeholder + owner | 3 answers; fix list includes F01-F03 |
| Q-NL-27 | OPEN | minor | stakeholder | Answers from note recipients |
| Q-NL-28 | OPEN | blocker (hosted real upload) | owner + spike | F07 delete test; consent line matches reality |
| Q-NL-29 | OPEN | minor | stakeholder | 3 answers |
| Q-NL-30 | OPEN | minor | stakeholder (notice CA) | Count of wrong comparisons |
| Q-NL-F01 | OPEN | blocker (2B real run) | owner + spike | Fix count or disable GST-ITC-006 |
| Q-NL-F02 | OPEN | major | spike | 3 planted suppliers labelled right |
| Q-NL-F03 | OPEN | major | stakeholder + owner | 3 answers; action wording decided |
| Q-NL-F04 | OPEN | minor | spike | Count on first real file |
| Q-NL-F05 | OPEN | major | owner + spike | Host list; flag or disclosure line |
| Q-NL-F06 | OPEN | major | stakeholder + owner | Firm's answer; route chosen |
| Q-NL-F07 | OPEN | blocker (hosted real upload) | spike | Delete test result |
| Q-NL-F08 | OPEN | minor | spike | Spreadsheet method works on one 2B set |
| Q-NL-F09 | OPEN | minor | owner | First-month rule written |
| Q-NL-F10 | OPEN | minor | owner | Drop order for a 20-min slot |
| Q-NL-F11 | OPEN | minor | owner + stakeholder | Label decided |

Counts [computed]: 41 questions (30 + 11 follow-ups). Closed 1. Open 40: blockers 4 (Q-NL-02, Q-NL-28, F01, F07), major 15 (01, 03, 04, 05, 08, 10, 13, 19, 20, 21, 26, F02, F03, F05, F06), minor 21 (06, 07, 09, 11, 12, 14, 15, 16, 17, 22, 23, 24, 25, 27, 29, 30, F04, F08, F09, F10, F11). Check: 4 + 15 + 21 = 40.

None of the four blockers touches the local GSTR-1 checker. All four sit on the 2B half and the hosted upload, which is plan step 2's "the app with the firm's permission".

---

## 5. Verdict per claim in the notices area

| Claim | Verdict | Basis |
|---|---|---|
| CL-16 Not built: Table 8, 17(5), OCR, IMS screen, 3B, notice reply, filing, 2B attach in UI | holds | Code agrees; the 3B parser gives totals only (R2, V15), so "3B in the comparison" is not near |
| CL-21 IMS accept/reject by hand; genuine bills rejected by mistake | unsourced | One interview; no count (Q-NL-20) |
| CL-42 Findings will be correct on real data | unsourced overall; **contradicted** for GST-ITC-006 | 0 real files [measured]. The late-filer finding misstates its own evidence by construction (V1-V3) |
| CL-43 IMS guidance is safe to act on | **contradicted** | "Not at risk, no action needed" on a two-invoice basis, day-only test, no "do not claim in 3B" (V1-V6) |
| CL-44 Notice work can stay out of scope | owner decision | Supported for now by both rounds; reopen only if Q-NL-05/13 show it in 2+ firms |
| CL-47 Known gaps: 17(5) 0/2; double entry as month total | holds [measured] | But the "18 of 18" headline next to it is unsourced until Q-NL-04 |
| CL-48 / subject L18 "uploaded tables deleted after 90 days" as the retention story (touches this area via Q-NL-28) | **contradicted** as complete | Row-level vendor data outlives it (R6, V15); deletion path partial (V10) |
| Round b) K4 "switch off investigation LLM, Rs 0, nothing leaves Mumbai" | **contradicted** in part | Shared key (V8); outbound list missing |

**Bottom line for the owner (persona view, to test):** the notice angle stays a question, not a build. The urgent finding from this round is not about notices at all: before a real client's 2B goes through the app, the late-filer finding must count months, not invoices, or be switched off, and the consent line must describe what deletion really does. Both are hours of work or a switch, not features, and both protect the one thing a notice CA would warn friends about: a wrong line printed as fact under the firm's name.
