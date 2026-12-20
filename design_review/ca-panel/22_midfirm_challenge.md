# 22 midfirm: challenge (round c)

Critic role: a mid-size, multi-partner CA firm (audit + GST + ITR). Written 2026-12-16.
Reads: `00_subject.md`, `01_register.md`, `20_midfirm_questions.md`, `21_midfirm_answers.md`, `outreach/90-day-verdict.md`, `outreach/pain-log.md`, `outreach/meetings/2026-11-22-ca-meeting-1.md`, `outreach/ca-outreach-playbook.md`, `outreach/ca-pipeline-tracker.csv`, `demo-firm/README.md`, and the product code where an answer could be re-checked cheaply.

**Simulation warning.** The partner voice in this area is SIMULATED. Nothing here is customer evidence. "CLOSED" below means the author's answer holds as reasoning, code fact or web fact. It never means a real mid-size firm wants something. The only customer evidence is one interview (CA1).

**Tags.** [measured] given to the panel. [verified] checked now (URL or repo file and line). [computed] arithmetic shown. [estimate] a labelled guess. [claim] quoted from the subject or baseline, not checked.

**Status key.** CLOSED = the answer holds, with a reason. OPEN = not settled; severity blocker | major | minor, and what closes it. An EXTERNAL INPUT answer that only writes a good interview line stays OPEN: the assumption is untested until a real firm answers.

---

## 0. Re-checks run in this round

| # | What I re-checked | Result | Tag | Source |
|---|---|---|---|---|
| R1 | Author's K1: both sign-up routes create a new organisation; no invite route | Holds. Email signup creates an org (L60); Google sign-in creates `"<name>'s Organization"` (L41-46). The team page still says "Manage roles and invite new members" (L21) | [verified, code read] | `apps/web/src/app/api/auth/signup/route.ts` L52-62, L96-100; `apps/web/src/app/api/auth/google/callback/route.ts` L41-56; `apps/web/src/app/(dashboard)/settings/team/page.tsx` L21 |
| R2 | Author's K3 correction: "AcctQAI has identified" appears only when something has resolved | Holds. `ledgerNote` is set only when `ledger.resolvedTotalRs > 0` (L70-73). Footer "with AcctQAI (acctqai.com)" is always printed; the file name always starts `AcctQAI-` (L127) | [verified, code read] | `apps/web/src/app/api/v1/investigations/report/export/route.ts` L70-73, L127; `apps/web/src/lib/audit-report-pdf.ts` L239-242 |
| R3 | **New.** What the PDF letterhead says when the firm has not set a brand name | `preparedBy = org.reportBrandName \|\| org.name \|\| "AcctQAI"`. Default `org.name` is `"<signup person's name>'s Organization"` from both sign-up routes. A firm that never opens Settings > General sends a PDF headed with a staff member's personal name plus "'s Organization" | [verified, code read] | export route L113; signup route L96-100; Google callback L41 |
| R4 | **New.** Which run the PDF exports | Only `connectionId` is read from the request. It exports the most recently *started* CURRENT run of that client. Runs for different periods all stay CURRENT (supersede is per client + period). A manager who re-runs September after October gets a September PDF, with no way to pick the period | [verified, code read] | export route L36, L47-51; `apps/web/src/lib/investigations/persist.ts` L4-17, L56-64 |
| R5 | **New, contradicts the data answer in Q-MF-24.** What survives the 90-day table deletion | (a) `InvestigationFinding.evidenceJson` holds the **materialised raw ledger and 2B rows** of each finding (`rows: [...gap.glRows, ...gap.docRows]`), by design (CLAUDE.md principle 6) and findings are never deleted (principle 7). They go only when the client connection or the whole org is deleted (cascade). (b) `VendorComplianceRecord` keeps vendor name, vendor GSTIN, invoices at risk and amount at risk per month, built "to outlive the raw table". (c) `QueryLog` keeps the question text with `onDelete: SetNull`, so it survives even deleting the client's connection | [verified, code read] | `packages/investigation-engine/src/investigations/gst-vendor-itc.ts` L38; `packages/db/prisma/schema.prisma` L379-398, L471-487, L520-525; CLAUDE.md "Eight frozen architecture principles" 6-7 |
| R6 | **New.** Does 2B vs books skip purchases that can never be in 2B (unregistered supplier, import on bill of entry, RCM)? | No. Every purchase voucher whose invoice number is not in 2B becomes `G2BGL-002`, titled "vendor may not have filed", and feeds the headline finding. There is no GSTIN column in the ledger parser, no unregistered, import or RCM filter. The demo 2B file is "B2B invoices" only (README L46), so import IGST (which sits in a separate 2B section) is never read. Searching the engine and reconciliation code for "rcm", "reverse charge", "impg" or "import of goods" finds nothing outside the GSTR-1 scanner | [verified, code read; effect on a real file untested] | `packages/doc-parsers/src/reconciliation/gl-gstr2b.ts` L94-116; `packages/doc-parsers/src/reconciliation/gl-utils.ts` L82-110; `packages/investigation-engine/src/investigations/gst-vendor-itc.ts` L45-60; `demo-firm/README.md` L46 |
| R7 | **New.** What is the 2B match key? | Invoice number only (normalised), not supplier GSTIN + invoice number. Two suppliers who both issue invoice "45" merge into one 2B entry, and a non-filer's bill "45" in the books is matched to the other supplier's filed bill, so the non-filer is not flagged | [verified, code read; frequency on real 2B untested] | `gl-gstr2b.ts` L24-36, L92-100; `gl-utils.ts` L136-144 |
| R8 | Author's Q-MF-03 vendor pages | Masters India: invoice-level "bucket segregation" for 8A and PR, plus a vendor-wise summary; buckets are not named, and nothing mentions 17(5), credit notes, timing or 6A1/6B. ClearGST: download 8A, import PR, run match, "Download Report"; no cause categories named | [verified] | https://docs.mastersindia.co/masters-india-gst-software/introduction/reconciliation/gstr-9-8a-vs-purchase-register-reconciliation ; https://docs.cleartax.in/product-help-and-support/for-large-businesses/cleargst/reconciliation/gstr9-table-8a-vs-pr-matching |
| R9 | Author's defence: a mid firm's clients file GSTR-1 monthly | Holds for this persona. QRMP is open only up to ₹5 Cr aggregate turnover in the current and preceding year; the persona's clients are ₹10-100 Cr [estimate, persona], so all file monthly | [verified] | https://tutorial.gst.gov.in/userguide/returns/FAQs_change_profile.htm |
| R10 | Author's K15 re-derivation (0.96 findings per client-month) | Wrong numerator. 54 includes the 34 GSTR-1 problems, which are found by the separate local checker and produce no app findings. The app density is 60 / 56 = 1.07 findings per client-month [computed], as the critic said. More useful: 56 − 29 clean = 27 client-months with findings [computed from README L37 [claim]]; 60 / 27 = 2.2 findings per problem month [computed]; 60 / 18 = 3.3 findings per planted cause [computed] | [computed] | README L37; [measured] |
| R11 | Vendor follow-up drafts: in the PDF? | No. They are built on the Investigations page (`page.tsx` L11, L177) from `vendor-drafts.ts`, which says the texts "go to a third party **under the client's name**". The subject's "Health Check PDF ... with draft follow-ups to vendors" (subject L16) is wrong as written | [verified, code read] | `apps/web/src/lib/investigations/vendor-drafts.ts` L1-16; `apps/web/src/app/(dashboard)/investigations/page.tsx` L11, L177 |
| R12 | Size of CA1's practice | Not recorded. Pain log: ceiling "Not asked yet", fee and software spend "Not asked yet"; meeting note "Who: (name, firm, city to fill in)". Both 20 and 21 call CA1 "a small GST-heavy practice". That label is unsourced | [verified, file read] | `outreach/pain-log.md` L68; `outreach/meetings/2026-11-22-ca-meeting-1.md` L3 |
| R13 | Q-MF-18: tracker and scoreboard | Holds. Tracker holds only an example row; scoreboard filled only for 29 Nov (1 interview, 0 files, 0 monthly, 0 paying) | [verified, file read] | `outreach/ca-pipeline-tracker.csv`; `outreach/90-day-verdict.md` L40-43 |
| R14 | Q-MF-24: no consent step at upload | Holds. "consent" appears only on the privacy page; the privacy page states 90-day GL table retention and says nothing about findings or evidence rows | [verified, code grep] | `apps/web/src/app/privacy/page.tsx` L66-73 |

---

## 1. Challenge of each answer

### Q-MF-01. Table 8 minutes by role, biggest and smallest client
Answer: EXTERNAL INPUT, January, ask staff as well as partner. **OPEN, minor.** The ask is well formed. It is minor only because the author dropped Table 8 for this season (X4), which I accept. It becomes major the day Table 8 is reconsidered. One hole: the answer still calls CA1 "one small practice"; CA1's size was never recorded (R12, F06). Closes when 3 firms with clients above ₹5 Cr give per-role minutes for a named client.

### Q-MF-02. Most common cause of the 8D difference
**OPEN, minor.** Same reasoning as Q-MF-01. The "2 of 5 clients" trigger for "engine cannot help" is a sensible pre-set bar. Closes with 5 logged client reasons from at least 2 firms.

### Q-MF-03. Do existing tools already bucket 8D by cause?
**CLOSED for the part that matters now.** I re-read both vendor pages (R8). Invoice-level 8A vs purchase register matching is already sold by at least two vendors, so "Table 8 matching" is not a gap. Cause-bucketing (17(5), credit notes, timing to 8C, 6A1 errors) is not stated on either page: **OPEN, minor**, closes with the interview line "Aapka software 8D ka breakup deta hai, ya sirf match / unmatched?" asked of 3 firms that use one of these tools.

### Q-MF-04. Where would saved time go; manager time or only article time?
**OPEN, major.** This is the verdict file's own thesis (verdict L5-9) and it is still unasked of anyone (pain-log L32, L68). The author's pass bar ("the manager names review minutes saved") is right for a mid firm. Closes when 3 firms answer, partner and manager separately.

### Q-MF-05. If 20 new clients came tomorrow, what stops you?
**OPEN, major.** Pain-log L29 calls this "the real question" and it was not asked of CA1 (pain-log L68). Answer wording holds. Closes with the first answer logged word for word from 3 firms.

### Q-MF-06. Ask minutes twice, partner and staff
**OPEN, minor (owner decision).** The recommendation (a) holds. The new sub-rule "no pain-log score may reach 12+ on partner-only minutes" changes the pain log's build bar (pain-log L62). It is not the verdict rule, so verdict rule 5 does not bind it, but the owner should write it into the pain log with a date so it is not applied after the fact. Closes when the owner writes the rule, or rejects it, in `outreach/pain-log.md`.

### Q-MF-07. Who does, reviews and signs; should the software show it?
**OPEN, minor.** The added clause ("or is it already in your Excel / register?") is a good test against building a review trail nobody needs. Minor only because mid firms are deferred (X3). Closes with answers from 2 multi-partner firms.

### Q-MF-08. Two clients' 2B for the same month through the UI
**CLOSED (as a fact).** The owner's README already records the failure (README L86-88) [claim, owner's own note]; a production run would only confirm it. But the answer's consequence is incomplete: see **F05**. If only the owner's loader can attach 2B, no firm can "run it on real client data at least twice, without being asked" (verdict L21), because every run needs the owner first. "Build only when a real firm hits the blocker" and "count firms using monthly" cannot both hold.

### Q-MF-09. End-to-end production demo with PDF export, on a hotspot
**OPEN, blocker.** The production deploy and demo account load are unverified [measured]. The test, its cost [estimate: 45 min] and its pass bar hold. Add two checks found this round: the exported PDF's letterhead shows the demo firm's name, not "<name>'s Organization" (R3, F02); and the export picks the intended month (R4, F03). Closes when the owner runs it before the next interview and writes the result in the scoreboard note.

### Q-MF-10. Would you send this PDF on your letterhead?
**OPEN, major.** Pass bar (2 of 3 send after under 10 minutes of edits) holds. Order matters: if the Q-MF-33 accuracy fixes are made first, Q-MF-10 tests the fixed PDF; say which version was shown when logging. Closes with 3 partners' answers.

### Q-MF-11. Working papers as-is; Excel or PDF?
**OPEN, minor.** Holds: ask after a real month, not after the demo. The "CSV in a few hours" figure is [estimate] and is not a reason to build before the answer. Closes after the first real client month.

### Q-MF-12. Full Tally data (bank, payments) for audit vs GST-only clients
**OPEN, minor.** Holds. Closes with counts by type from 2 firms of different kinds.

### Q-MF-13. How many clients' Tally data sits with the firm
**OPEN, major** (ASM-027 is load-bearing). Holds. One gap: the answer's "under half" threshold is an [estimate]; set it before asking. Also note CA1 said 2B reconciliation "is done in Tally" (meeting L9), so ask in the same breath which tool already does it (links to ASM-046, techfirm). Closes with counts from 3 firms.

### Q-MF-14. When would you run it; all clients or big ones?
**OPEN, major** (ASM-028 is load-bearing; the verdict counts monthly users). Holds; the monthly GSTR-1 point is now verified for this persona (R9). Closes after 3 firms answer following a real result.

### Q-MF-15. Who decides on software, how long, which budget
**OPEN, minor** for the 74-day window [computed F4], because mid firms are deferred. Becomes major if the owner puts mid firms in scope (F09). Closes with answers from 2 multi-partner firms.

### Q-MF-16. Weekly build hours vs conversation hours
**OPEN, major (owner decision).** The recommendation (a) holds and costs [estimate] 5 minutes a week. History supports it: the 1, 7 and 15 Dec milestones were missed and only one scoreboard week is filled (R13). Closes when the two columns exist in the verdict file and the 20 Dec row is filled.

### Q-MF-17. Open a mid-firm interview without naming GSTR-1
**OPEN, minor.** Holds as a method. Tension: the author also says mid firms are interview sources only, yet the bar needs 3 mid-firm interviews; at 1 interview in about 4 weeks so far [claim scoreboard] that may not happen by 28 Feb. Closes after 3 mid-firm interviews, or when the owner decides mid firms are out of scope (F09).

### Q-MF-18. Replies to the GSTR-9 hook; next hook
**OPEN, minor (owner).** The repo part holds (R13). Only the owner knows the reply count. The hook recommendation (11th / 14th monthly) holds. Closes when the owner writes the reply count into the tracker.

### Q-MF-19. Which counts decide the row; "monthly" vs "in season"
**CLOSED.** The verdict file already decides on payers and monthly users (verdict L15-21) [verified, file read]. Keeping the rule and adding a dated note that mid firms are interview sources does not edit the rule. The subject's "scored on four counts" is wrong (X6).

### Q-MF-20. Can a second person join a firm's account?
**CLOSED (as a fact)**: no route in the app (R1). The follow-on choice (manual DB move per pilot user vs invite flow later) is **OPEN, minor (owner)**, and the misleading "invite new members" copy remains. Closes when the owner picks a route and either fixes or caveats the copy.

### Q-MF-21. Advisory letter, management letter or certificate? UDIN?
**OPEN, minor.** Holds; it is a CA's judgement, correctly routed. Closes with 3 partners' answers.

### Q-MF-22. "ITC checked", 17(5) missed, notice follows: who is responsible?
**OPEN, major.** The sample scope line "17(5) blocked credit, RCM aur import ITC check nahi hue" is now backed by code: there is no RCM or import handling (R6). It must go further: R6 shows unregistered, RCM and import purchases are not just unchecked, they may be **wrongly reported as "vendor may not have filed"**. A scope line cannot fix a wrong finding (F07). Closes with accepted wording from 2 partners and 1 notices CA, after F07 is answered.

### Q-MF-23. Who chases a non-filing supplier: the firm or the client?
**Partly CLOSED.** The code already answers the design side: the drafts go "under the client's name" and sit on the Investigations page, not in the PDF (R11). So the subject's L16 wording is wrong and should be fixed. The market side, **OPEN, minor**: whether a CA wants to hand these drafts to the client. Closes with answers from 2 firms.

### Q-MF-24. One-page data note; will you upload after reading it?
**OPEN, blocker. The answer contains a factual error.** It tells the owner to write "uploaded tables are kept 90 days, then deleted". The code keeps more than tables (R5): each finding stores the client's raw ledger and 2B rows as evidence, with no expiry; per-vendor names, GSTINs and amounts at risk per month are kept on purpose after the tables go; query text survives even deleting the client. A data note that says "90 days" would be wrong, and a mid firm's IT person who asks "what stays after 90 days?" would catch it. This also bears on two items the owner has already decided: "client data never stored beyond the analysis the firm asked for" and "never store client files without explicit consent". I am flagging the conflict, not reopening those decisions. See F01. Closes when the note lists every store (tables, evidence rows, vendor records, query log), how long each one lasts and how to delete it, the owner confirms it against the code, and 1 firm agrees in writing to a one-month run after reading it.

### Q-MF-25. Teaching a new article; one firm format?
**OPEN, minor.** Holds. Closes when 2 firms' managers answer.

### Q-MF-26. What would this replace?
**OPEN, major.** This tests CA1's objection directly (meeting L60-65). Accepting "kuch nahi, add-on hoga" as a valid answer is right. Closes with named answers from 3 firms.

### Q-MF-27. Software spend; fine vs expensive price
**OPEN, major.** A price is required by 15 Jan (verdict L34), 30 days away [computed: 15 + 15], and the two baselines disagree (C-5). The anchors are correctly labelled "for the owner only". Closes with spend from 3 firms **and** an owner-written price before 15 Jan; the second does not wait for the first.

### Q-MF-28. Clause 44 and ITC reconciliation at tax audit
**OPEN, minor.** Holds. Correctly limited by verdict rule 4. Closes with 2 mid-firm answers.

### Q-MF-29. Rule 11(g); does this tool need its own trail?
**OPEN, minor.** Holds; the facts are right (no user recorded per run or disposition; schema L432, L509-510 [verified by author]). Closes with 2 audit partners' answers.

### Q-MF-30. First real manufacturer's month: load failures, findings, accepted, review minutes
**OPEN, major.** Fixing the pass bars before the run is right. But the run will probably fail its 80% "accepted" bar for known code reasons: unregistered, RCM and import purchases flagged as "vendor not filed" (R6), and non-filers hidden by invoice-number collisions (R7). These are not new features; they are accuracy risks the demo cannot show, because the demo has no such vouchers [estimate from README L26-35, which lists none]. Run the cheap tests F07 and F08 first, so the real-file result is not spent finding a known problem. Scale note: the demo's own ₹31 Cr auto-parts client has 1,279 ledger rows over 7 months [claim README L32], about 2,190 a year [computed: 1,279 / 7 x 12], all voucher types counted; real volume is unknown. Closes with the four counts from one real manufacturer month.

### Q-MF-31. Of "in 2B, not in books" bills: timing, not the client's, or missing expense
**OPEN, major.** Pass bar holds and is strict in the right direction. Closes after 3 real client months.

### Q-MF-32. Test on last year's filed data
**OPEN, major.** Best first real-file test for a careful firm; agreed. Two dependencies the answer does not state: it is a hosted upload, so F01 and Q-MF-24 must be settled first; and the 2B can only be attached by the owner's loader (Q-MF-08), so it is an owner-run test. Closes when one firm hands over one filed month and the run is logged under "files tested".

### Q-MF-33. PDF accuracy fixes vs review gate
**OPEN, major (owner decision).** Splitting correction from feature holds. Add three items to the correction list, all found this round: the letterhead fallback to "<name>'s Organization" (R3, F02); picking the period (R4, F03); and the scope line saying which purchase types were not checked (R6). The 1-2 hour figure is [estimate]. Closes when the owner writes the decision before the next partner sees the PDF.

### Q-MF-34. What will your IT person ask?
**OPEN, minor.** Holds. Closes when 3 firms' lists are logged word for word.

---

## 2. The author's defences, challenged

| Defence | Verdict | Why |
|---|---|---|
| "The mid firm is not the main target" | **Owner decision, not settled.** | The context says "mostly" Tier-2/3 GST-heavy. That does not exclude multi-partner firms in those cities. Q-MF-19 decides how they are counted, not whether they are in scope. See F09. |
| "Monthly is right for a mid firm's GST clients" | **Holds** for monthly filing (R9). | Whether the team would *run a check* monthly is still Q-MF-14. |
| "Table 8 minutes 4-8.5 h are as unsourced as 30-60 min" | **Holds.** | Neither number may price anything. |
| K15 "0.96 per client-month" | **Contradicted** (R10). | The correct demo density is 1.07; the review-load point is 3.3 findings per planted cause. See F04. |
| "CA1 is one small practice" (both files) | **Unsourced** (R12). | Size was never recorded. See F06. |

---

## 3. Follow-ups (new holes)

| ID | Hole | Question (usable as-is) | Severity | Who | Closes when |
|---|---|---|---|---|---|
| Q-MF-F01 | The 90-day retention claim (subject L18, playbook L138, the Q-MF-24 draft) is incomplete. Raw client rows live on as evidence in findings, with no expiry; vendor records and query text also outlive the tables (R5). This bears on the decided rules "never stored beyond the analysis" and "never without explicit consent". | Owner: "List every place a client's rows or names are kept after a run, how long each lasts, and how a firm deletes them. Does the 90-day promise cover evidence rows? If not, which do you change: the promise, or the retention?" | **blocker** for any hosted real-file month | owner | A dated written answer, checked against `schema.prisma` and `persist.ts`, used in the data note |
| Q-MF-F02 | The PDF letterhead falls back to "<signup name>'s Organization" when no brand name is set (R3) | Owner: "On the demo account and on any pilot firm's account, is the brand name set? Should export refuse until it is?" | major (a partner sees a staff member's personal name on their letterhead) | owner | Brand name checked on the demo account in the Q-MF-09 run; decision written |
| Q-MF-F03 | The PDF exports the latest-started CURRENT run, not a chosen month (R4) | Owner: "If a manager re-runs an older month, which month's PDF goes out? Is that acceptable for a pilot?" | minor | owner (spike, 10 min) | One check on the demo account: run Oct, then Sep, export, note the month |
| Q-MF-F04 | 60 findings for 18 causes (3.3 each) [computed]. If most are the same cause carried across months, a manager reviews the same item again and again | Owner: "In the demo run, how many of the 60 findings are a carried repeat of an earlier month's cause? Findings per cause per month?" | minor | owner (from existing run output) | One count written into the README |
| Q-MF-F05 | "Use = ran it at least twice without being asked" (verdict L21) cannot happen while only the owner's loader attaches 2B (Q-MF-08). Waiting for a firm to hit the blocker means no firm can reach "use" | Owner: "Does a run count as 'use' if you loaded the 2B and the firm pressed Run? Write it down now, dated, before any firm runs." | major (decides whether row 2 of the verdict is reachable) | owner | A dated note in the verdict file under rule 5 |
| Q-MF-F06 | CA1's firm size is unrecorded; both 20 and 21 call it "small" (R12) | To CA1: "Aapki firm mein kitne log hain, aur GST clients kitne hain? Monthly kitne, quarterly kitne?" | minor | CA1 (stakeholder) | Logged in the pain log |
| Q-MF-F07 | Purchases that can never appear in 2B (unregistered supplier, RCM, import on bill of entry) become "vendor may not have filed" findings (R6). The demo has none, so "0 false flags" says nothing about them | Cheap test, owner, about 1 hour [estimate]: copy one demo client's ledger and 2B to a scratch folder outside the repo, add one unregistered-supplier bill, one GTA freight bill under RCM and one import bill. Run the engine on the copy. Do they show up as "vendor not filed"? Then ask a CA: "Manufacturing clients mein kitne purchase bills unregistered, RCM ya import ke hote hain?" | **major** (a manufacturer's first real month could be mostly false "not filed" findings) | owner (spike), then stakeholder | Spike result written down; if flagged, the scope line and the Q-MF-30 pass bar account for it before any real run |
| Q-MF-F08 | 2B match key is invoice number only, not GSTIN + number (R7). Small suppliers who number bills 1, 2, 3 collide, and a non-filer can hide behind another supplier's filed bill | Same scratch copy: give a non-filing supplier's bill the same number as a filed bill from another supplier. Is the non-filer still flagged? Ask a CA: "Kitne suppliers simple number (1, 2, 3) wale bill dete hain?" | **major** (missed non-filers on real data; the headline finding) | owner (spike), then stakeholder | Spike result written down |
| Q-MF-F09 | Whether multi-partner firms are in scope for the 74 days is decided nowhere | Owner: "Before 28 Feb, are multi-partner firms targets, interview sources only, or out? Which of Q-MF-07/15/17/20 do you then drop?" | minor | owner | One dated line in the verdict file or the playbook |
| Q-MF-F10 | Subject L16 says vendor follow-up drafts are in the PDF; they are on the Investigations page and written for the client to send (R11) | Owner: fix the subject and any pitch copy; in interviews ask "Ye draft aap client ko doge, ya khud bhejoge?" | minor | owner | Subject and pitch wording corrected |

---

## 4. Table of every question

| ID | Status | Severity | Who can answer | Needed |
|---|---|---|---|---|
| Q-MF-01 | OPEN | minor | stakeholder (3 firms, Jan) | Per-role minutes, named big and small client |
| Q-MF-02 | OPEN | minor | stakeholder | 5 client reasons logged |
| Q-MF-03 | CLOSED (matching sold); cause-bucketing OPEN | minor | web check done; stakeholder | "8D breakup?" asked of 3 tool users |
| Q-MF-04 | OPEN | major | stakeholder | Partner and manager answers, 3 firms |
| Q-MF-05 | OPEN | major | stakeholder | Verbatim ceiling answers, 3 firms |
| Q-MF-06 | OPEN | minor | owner | Dated rule in the pain log |
| Q-MF-07 | OPEN | minor | stakeholder | 2 multi-partner firms |
| Q-MF-08 | CLOSED (fact) | (see F05) | owner's README | none |
| Q-MF-09 | OPEN | **blocker** | owner | Production run incl. PDF letterhead and month, before next demo |
| Q-MF-10 | OPEN | major | stakeholder (3 partners) | Send or not, edits listed, PDF version noted |
| Q-MF-11 | OPEN | minor | stakeholder after a real month | Excel vs PDF answer |
| Q-MF-12 | OPEN | minor | stakeholder | Counts by client type |
| Q-MF-13 | OPEN | major | stakeholder | Counts; preset threshold |
| Q-MF-14 | OPEN | major | stakeholder after a real result | Cadence answer, 3 firms |
| Q-MF-15 | OPEN | minor | stakeholder | Decision path, 2 firms |
| Q-MF-16 | OPEN | major | owner | Two scoreboard columns, filled weekly |
| Q-MF-17 | OPEN | minor | stakeholder | 3 mid-firm interviews, or F09 drops it |
| Q-MF-18 | OPEN | minor | owner | Reply count in tracker |
| Q-MF-19 | CLOSED | none | verdict file | none |
| Q-MF-20 | CLOSED (fact); route OPEN | minor | owner | Pilot route chosen; copy fixed |
| Q-MF-21 | OPEN | minor | stakeholder (partners) | 3 answers |
| Q-MF-22 | OPEN | major | stakeholder (partners, notices CA) | Accepted wording, after F07 |
| Q-MF-23 | Partly CLOSED (code) | minor | stakeholder | 2 firms on who sends |
| Q-MF-24 | OPEN, answer has factual error | **blocker** | owner then stakeholder | F01 answered; correct note; 1 written yes |
| Q-MF-25 | OPEN | minor | stakeholder (managers) | 2 firms |
| Q-MF-26 | OPEN | major | stakeholder | Named replacement, 3 firms |
| Q-MF-27 | OPEN | major | stakeholder + owner | Spend from 3 firms; price written by 15 Jan |
| Q-MF-28 | OPEN | minor | stakeholder | 2 mid firms |
| Q-MF-29 | OPEN | minor | stakeholder | 2 audit partners |
| Q-MF-30 | OPEN | major | spike with a firm | F07, F08 first; four counts |
| Q-MF-31 | OPEN | major | spike with a firm | 3 real months classified |
| Q-MF-32 | OPEN | major | stakeholder + owner | F01 settled; one filed month run |
| Q-MF-33 | OPEN | major | owner | Written decision incl. F02, F03, scope line |
| Q-MF-34 | OPEN | minor | stakeholder | 3 lists verbatim |
| Q-MF-F01 | OPEN | **blocker** | owner | Every data store, lifetime, deletion, written |
| Q-MF-F02 | OPEN | major | owner | Brand name check; decision |
| Q-MF-F03 | OPEN | minor | owner (10-min spike) | Which month exports |
| Q-MF-F04 | OPEN | minor | owner | Repeat count in demo findings |
| Q-MF-F05 | OPEN | major | owner | Dated note: does an owner-loaded run count as use |
| Q-MF-F06 | OPEN | minor | CA1 | Team size and client count |
| Q-MF-F07 | OPEN | major | owner spike, then stakeholder | Unregistered/RCM/import test result |
| Q-MF-F08 | OPEN | major | owner spike, then stakeholder | Invoice-number collision test result |
| Q-MF-F09 | OPEN | minor | owner | Mid-firm scope line |
| Q-MF-F10 | OPEN | minor | owner | Subject L16 and pitch fixed |

Counts [computed by count]: 44 questions (34 + 10 follow-ups). Fully CLOSED: 2 (Q-MF-08, 19). Closed on the fact, with a minor part still open: 3 (Q-MF-03, 20, 23). Otherwise OPEN: 39 [computed: 44 − 2 − 3]. Blockers: 3 (Q-MF-09, Q-MF-24, Q-MF-F01). Major: 17 (Q-MF-04, 05, 10, 13, 14, 16, 22, 26, 27, 30, 31, 32, 33, F02, F05, F07, F08).

---

## 5. Verdict per claim in the midfirm area

| Claim | Verdict | Basis |
|---|---|---|
| CL-02 Every decision stays with the CA; report under the firm's name | **contradicted** (as product behaviour; true only as policy) | No review step, no user on runs or dispositions (K2); "AcctQAI" in footer and file name (R2); letterhead can default to a person's name (R3) |
| CL-08 GL vs 2B flags suppliers who never filed | **unsourced** on real books (holds on demo: 18/18 [measured]) | 0 real files [measured]; R6 and R7 give code reasons to expect false flags and misses on manufacturer data |
| CL-10 Bills in 2B not in books, "book it or reject in IMS" | **unsourced** | Q-MF-31 not run; CA1 reported mistaken IMS rejections [claim] |
| CL-11 Duplicate payment detection works | **unsourced** on real data (holds on demo, with the named "bill entered twice" gap [measured]) | Q-MF-12 not asked |
| CL-12 Practice page shows all clients and findings | **contradicted** for any firm with more than one user | No way for a second user to join (R1) |
| CL-13 Health Check PDF under the firm's name with vendor follow-ups | **contradicted** (wording) | Drafts are not in the PDF and are written for the client to send (R11); firm-name gaps (R2, R3); no scope line |
| CL-17 Only a loader script attaches 2B to a client | **holds** | README L86-88 |
| CL-19 CA1: Table 8 takes 30-60 min per client | **unsourced** beyond one interview | One CA, firm size unrecorded (R12) |
| CL-26 Run one real client month | **owner decision** (blocked) | Needs F01, Q-MF-24, Q-MF-09 first; F07/F08 advised before a manufacturer |
| CL-30 Build option: GSTR-9 Table 8 now | **contradicted** | 15 days to due date [computed F5]; 20 months of data needed (K6) and deleted at 90 days (K7); invoice-level matching already sold (R8) |
| CL-31 Build option: client-specific 2B screen | **owner decision** | The only option that removes a documented blocker; tied to F05 |
| CL-32 Verdict scored on four counts | **contradicted** | Verdict decides on payers and monthly users only (verdict L15-21) |
| CL-37 Capacity thesis | **unsourced** | Q-MF-04, Q-MF-05 never asked of anyone |
| CL-38 Product ready for a real client month | **contradicted** | Deploy unverified [measured]; loader-only 2B; one login; retention note wrong (R5) |
| CL-40 3+ firms paying by 28 Feb 2027 | **unsourced** (price is an owner decision due 15 Jan) | 0 paying [claim scoreboard]; no price written (C-4) |
| CL-15 / CL-48 data retention claims (shared with techfirm, raised here via Q-MF-24) | **contradicted** | Evidence rows, vendor records and query text outlive the 90-day table deletion (R5) |

**One-line read for the synthesis (simulated partner, a hypothesis only):** "Before I look at features, show me what you keep after the 90 days, run it on a manufacturer's books that have unregistered and import purchases in them, and take your name off my letterhead."
