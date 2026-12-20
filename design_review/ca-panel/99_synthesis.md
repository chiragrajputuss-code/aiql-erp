# 99 Synthesis: what the simulated CA room says, what holds, and what only the owner can decide

Written 2026-12-16. Read in full: every file in this folder (`00_subject.md`, `01_register.md`, `10`-`12` smallgst, `20`-`22` midfirm, `30`-`32` notices, `40`-`42` techfirm, `50_audit_1.md`, `51_audit_2.md`, `60_alt_notices-first.md`, `90_chair.md`). The baseline files were not re-read by the synthesis; it relies on the panel's citations of them. Nothing in the repo was changed.

**SIMULATION WARNING.** The CA firms in this panel are SIMULATED personas. Every "a CA firm wants / would pay / would reject" below is a hypothesis to test in a real interview, never evidence. The customer evidence is still exactly **one** warm interview (CA1). **No CA firm was asked anything during this panel.** The owner asked "what would CA firms really want if someone simply asked them". That question is still open, because nobody has asked them yet.

**Tags.** [measured] = measured facts given to the panel, or a repo check or local re-run by a panel file (file named). [verified] = web fact; the URL is in the panel file cited. [computed] = arithmetic shown. [estimate] = a labelled guess. [claim] = from the subject, baseline or a panel file, not checked.

**Where the subject's required ending lives.** `00_subject.md` L58-60 asks for (a) a ranked list of what to pitch and what to build and (b) interview questions usable as-is in Hindi or English. (a) is in section 5.3. (b) is the interview card in section 6.3. Both are conditional on tests, and neither is a plan.

---

## 1. VERDICT: **premise in doubt**

The premise is in doubt. It has not been disproved. The plan's *method* (ask firms where the hours go, then test a real file) is sound. The plan's *pitch* (step 4, "one client's whole month in one place", led by the GSTR-1 pre-check) rests on a mechanism and a gap that the panel's desk checks contradict on paper. It was not tested in the field, because no field test happened.

### Deciding reasons

1. **The GSTR-1 lead rests on a mechanism the public record contradicts, and on a catch rate a CA will not see on night 1.**
   - The portal marks a failed upload "Processed with Error" and gives a per-invoice error report [verified, 50 A1; 10 SG-F1; 12 C-F13]. So ASM-002 is likely-false (50).
   - CA1's own meeting note says two different things about the mechanism (12 C-F14 [measured]).
   - With nothing pre-marked, the checker finds **10 of 34** planted problems [measured, re-run in 12 C-F1; confirmed by grouping the answer key in 51 A1]. The other 24 need buyer statuses marked by hand (ASM-007 likely-false, 50).
   - IDs: CL-03 and CL-06 contradicted (12), X-04 (90).
2. **The firms that would pay already own tools that claim these checks. The firms without a tool have the lowest price ceiling** (90 X-10).
   - TallyPrime F6, Gen GST and Clear each claim GSTIN-status and HSN checks before upload [verified as vendor claims, 40 T1-T5]. CL-41 is contradicted on paper (42). ASM-046 is likely-false for GSTIN status (51).
   - The tool-less small firm's persona ceiling is ₹500-1,000 a month [estimate, 10 §3]. On staff cost alone, the saving is about 1× that price (10; 11 K-3) [computed from labelled estimates]. That fails the owner's own 20× rule (pain-log L50-52 [claim]).
3. **The hosted half cannot take real client data yet.** Each of these is an owner-only fix:
   - The "deleted after 90 days" line is false: no code deletes anything (90 CH-1, X-01 [measured]).
   - "Never leaves India" and "AI never sees your amounts" are false when the Groq key is set: bare JSON amounts go out unmasked (90 CH-3, CH-6, CH-8, X-02 [measured]; 51 A3).
   - The late-filer finding counts invoices instead of periods (90 CH-4, X-08 [measured]).
   - The 2B match key is the invoice number only, with no GSTIN (90 CH-5, X-09 [measured]).
   - A 2B can be attached to a client only through the owner's loader (ASM-022, false for self-serve, 50).
   - IDs: CL-15, CL-38 and CL-48 contradicted (42, 22).
4. **The evidence base has not moved, and the clock is short.**
   - 1 interview, 0 real files and 0 paying firms [measured]. The tracker has 0 real rows (12 C-F15 [measured]). 0 interviews were logged in the 24 days since 22 Nov [computed in 50 ASM-014].
   - 74 days remain to the verdict [computed: 15 + 31 + 28, 01 F4]. ASM-014 (warm intros give interviews fast enough) is likely-false at the current pace (50). AA-01 (90).
5. **The verdict instrument cannot yet see "use".**
   - The verdict file defines "use" two ways (90 CH-9 [measured]).
   - The local checker leaves no trace (50 A5).
   - The app needs the owner's loader to attach a 2B (22 Q-MF-F05).
   - So row 2 ("firms using monthly") cannot be reached by either half as built (90 X-05).

### What this verdict does NOT say

- It does not say CA firms lack GST pain. The panel never asked one.
- It does not say the product is bad. The engine's results on generated data stand: 17 of 18 checkable 2B and duplicate problems named, plus 1 shown as a month total [measured, 51 A2], and 0 findings without a planted cause [measured].
- It does not say "stop". Stopping is direction D0 in section 5, and it is an owner decision (SQ-01).
- It does not overrule anything the owner already decided. Section 4 lists where the evidence collides with those decisions; none is reopened.
- It does not rank the simulated personas' wants as real. They are question material.

### What evidence would move it

- **Up to "needs rework"**, meaning the GSTR-1 lead survives with a narrower claim. All four must hold:
  - In the first 5 interviews, at least 3 firms raise GSTR-1 upload rework *before* GSTR-1 is named (ASM-001, ASM-055).
  - At least 2 of those firms do not use the portal's error report, or find it no help (ASM-003).
  - At least 2 of those firms have clients for whom no one in the office runs Tally F6 or holds an e-way bill or e-invoice login (the merged X-03 count).
  - Pass bars are [estimate] thresholds, written here before any test.
- **Up to "sound"**, for the checker as a product:
  - One real file, run with nothing marked, names the invoices in the portal's error report before upload, with 0 false flags (ASM-005, Q-SG-05).
  - A firm then runs it again unprompted (ASM-016).
  - A firm names a price from the ladder (ASM-047).
- **Down, so the GSTR-1 lead is dropped as the front door**:
  - 0 of 5 firms raise it unprompted, or
  - every firm that raises it already runs F6 or a paid pre-upload check.
- **Sideways, toward notices (D2)**: at least 3 firms report 10 or more ITC-mismatch notices in 12 months, and data work is more than half the reply hours (60 §6 gate [estimate thresholds]).

---

## 2. CLAIMS: every CL with its verdict and the questions behind it

Verdicts come from the four claim tables (12 §5, 22 §5, 32 §5, 42 §5), adjusted where the chair (90) or the audits (50, 51) ruled otherwise. Questions are named by ID; their wording is in the file cited.

| CL | Claim, short | Verdict | Basis (file, ID) | Questions behind it |
|---|---|---|---|---|
| CL-01 | GST checking tool on Tally and portal files | owner decision | 12 §5 | Q-041, Q-SG-23 |
| CL-02 | Every decision stays with the CA; report under the firm's name | **contradicted** (as product behaviour) | 22 K2, K3: no review step, "AcctQAI" in the PDF body and file name; 90 CH-7: the Terms address "CAs, CFOs, and accountants" | Q-MF-07, Q-MF-33, Q-NL-F11, Q-CH-01 |
| CL-03 | GSTR-1 checker built and works, 34/34 | **contradicted** as a headline | 10/34 with nothing marked [measured 12 C-F1]; 22 "should be accepted" notes left out of the false-flag count [measured 12 C-F4]; 0 real files [measured] | Q-SG-F01, Q-SG-F02, Q-005, Q-SG-05 |
| CL-04 | Checker is local and uploads nothing | holds (static scan only) | 40 R1, 51 A5 [measured]; no runtime test; "share this report with AcctQAI" line (90 CH-6) | Q-045 / Q-TF-07, Q-TF-F05, Q-TF-17 |
| CL-05 | Reads portal JSON, Excel, Tally XML | unsourced | Generated files only; Tally XML beta (12) | Q-006 / Q-SG-06, Q-TF-25 |
| CL-06 | Names the lines the portal will drop or flag | **contradicted** in part | Portal names failing records [verified 12 C-F13]; cancelled buyers need marking [measured]; HSN cross-check is warning mode [verified 10 SG-F4]; error-report reader never saw a real file [measured 12 C-F6] | Q-002, Q-003, Q-004, Q-SG-F04, Q-SG-F05 / Q-TF-F09 |
| CL-07 | Checker not inside the app yet | holds | 42 | (none) |
| CL-08 | GL vs 2B flags suppliers who never filed | unsourced on real books (holds on the demo, 18/18 [measured]) | Unregistered, RCM and import purchases read as "not filed" (22 R6); match key is the invoice number only (90 CH-5 [measured]) | Q-MF-F07, Q-MF-F08, Q-030, Q-MF-30 |
| CL-09 | Recognises habitual late filers: "do not reject in IMS" | **contradicted** as built | Counts invoices, not periods; "late" is tested by day of month only (90 CH-4, X-08 [measured]; 32 V1-V6). 12 had rated it "unsourced"; the chair's code check overrides | Q-NL-F01, Q-NL-F02, Q-NL-F03, Q-031 |
| CL-10 | Bills in 2B not in books: "book it, or reject in IMS" | unsourced | 22 | Q-MF-31, Q-NL-20 |
| CL-11 | Duplicate payment detection works | unsourced on real data | 17 of 18 named, 1 shown as a month total [measured 51 A2]; payment data held by GST-only firms unknown | Q-026, Q-033, Q-MF-12 |
| CL-12 | Practice page shows all clients and findings | **contradicted** for any firm with more than one user | No invite path for a second user (20 K1 [measured]) | Q-MF-20, Q-021 |
| CL-13 | Health Check PDF under the firm's name with vendor follow-ups | **contradicted** (wording) | Drafts are not in the PDF and are written for the client to send (22 R11); vendor name in body; no scope line (20 K3) | Q-MF-10, Q-MF-33, Q-024, Q-MF-F10 |
| CL-14 | Plain-English and Hindi queries | **contradicted** ("built and working") | Hidden from customers since 21 Nov (40 R2 [measured]); the Terms still describe the feature (90 CH-7) | Q-TF-11, Q-049, Q-036 |
| CL-15 | AWS Mumbai; masked before LLM; deleted after 90 days | **contradicted** in part | No deletion job (90 CH-1); bare amounts unmasked (90 CH-3); Mumbai unverified on production (42) | Q-TF-F01..F04, Q-NL-F05, Q-NL-F07, Q-043 |
| CL-16 | Not built: Table 8, 17(5), OCR, IMS screen, 3B, notice reply, filing, 2B attach in UI | holds | 32; but the pricing page claims "Blocked ITC ... flagged" (90 CH-8) | Q-CH-02 |
| CL-17 | Only a loader script attaches 2B to a client | holds | 22 | Q-022, Q-MF-08 |
| CL-18 | CA1: GSTR-1 mismatch "every time"; 400-500 HSN lines; about 100 buyers | unsourced (one interview; the note contradicts itself) | 12 C-F14 [measured] | Q-001, Q-SG-F05, Q-055 |
| CL-19 | CA1: Table 8 takes 30-60 min per client | unsourced beyond one interview | 22 R12 (firm size unrecorded) | Q-017, Q-MF-01, Q-MF-F06 |
| CL-20 | Paper bills entered by hand | unsourced | 12 | Q-011 |
| CL-21 | IMS by hand; genuine bills rejected by mistake | unsourced | 32; a wrong reject can be undone before 3B [verified 12 C-F11] | Q-NL-20, Q-SG-24 |
| CL-22 | Vendors asked to fix the upload problem; none did | unsourced (hearsay) | 42; vendor pages claim the checks | Q-TF-18 / Q-SG-30 |
| CL-23 | "Everything in one tool" objection | holds as a quote; its meaning is unsourced | 42; 10 §3 hypothesis: "one tool = where I file" | Q-041 / Q-SG-23 / Q-TF-03 |
| CL-24 | Interview 10 firms | unsourced; the pace makes it likely-false | 1 interview [claim]; tracker empty [measured 12 C-F15]; ASM-014 likely-false (50) | Q-014, Q-013, Q-057 |
| CL-25 | Hindi deck, field note, 15-min demo | **contradicted** for small firms | Field note is in English and addressed to a content creator (11 K-6); the small-firm demo fallback shows no GSTR-1 finding (12 C-F3 [measured]); deploy unverified [measured] | Q-023, Q-SG-F08, Q-054 |
| CL-26 | Run one real client month | owner decision (blocked) | Blocked by X-01, X-02, X-08, X-09 (90) | Q-MF-F01, Q-MF-09, Q-MF-32 |
| CL-27 | Offer to "run it for them" | owner decision | ASM-037 likely-false as an unexamined assumption (51); the data note must exist first (90 X-07) | Q-015, Q-SG-F06, Q-037, Q-CH-07 |
| CL-28 | "One client's whole month in one place" | **contradicted** for tool-paying firms; owner decision for tool-less firms | 42; CA1 already does 2B in Tally (42 X13) | Q-040, Q-TF-F08, Q-TF-16 |
| CL-29 | Build: checker inside the app | owner decision | Only browser-only processing fits the no-upload rule (42; ASM-061) | Q-061 / Q-TF-14 |
| CL-30 | Build: GSTR-9 Table 8 now | **contradicted** | 15 days to the due date [computed 01 F5]; needs 20 monthly 2Bs [computed 20 K6]; 50 ASM-017 likely-false this season | Q-017 (ask in January, for FY 2026-27) |
| CL-31 | Build: client-specific 2B screen | owner decision | A precondition for app "use", but not the binding constraint (90 X-12) | Q-022, Q-MF-F05 |
| CL-32 | Verdict scored on four counts | **contradicted** | The decision rule uses payers and monthly users only (90 CH-9; 51 ASM-064 false) | Q-064, Q-SG-F07 |
| CL-33 | (implicit) GSTR-1 is the pain to lead with | unsourced | One firm; about 1× staff cost [computed from estimates, 10] | Q-001, Q-010, Q-SG-27 |
| CL-34 | (implicit) Bundle answers "one tool" | unsourced | 42 | Q-041, Q-040 |
| CL-35 | (implicit) Demo on generated data leads to real files | unsourced | 12 | Q-SG-22, Q-058 |
| CL-36 | (implicit) Firms will put real data in the hosted app | unsourced, and blocked today | 42; data promises false (90 X-01, X-02) | Q-042, Q-MF-24, Q-MF-34 |
| CL-37 | (implicit) Capacity thesis | unsourced | Never asked of anyone (22) | Q-018, Q-020 |
| CL-38 | (implicit) Product ready for a real client month | **contradicted** | Deploy unverified [measured]; loader-only 2B; single login; retention note wrong (22) | Q-023, Q-TF-F11, Q-022 |
| CL-39 | (implicit) Owner can hand-run and verify every finding | owner decision | ASM-051 likely-false for "every finding" (51); proposed split: "owner checks facts, CA judges treatment" (11 D-4) | Q-051, Q-SG-25 |
| CL-40 | (implicit) 3+ firms paying by 28 Feb | unsourced | 0 paying [claim]; no price written (01 C-4) | Q-047, Q-CH-03, Q-CH-05 |
| CL-41 | (implicit) Existing tools do not catch these GSTR-1 errors | **contradicted** on paper | Tally, Gen GST and Clear claim the checks [verified vendor claims, 40 T1-T4; 42 X14-X17]. Possible gaps, all unproven: clients with no e-invoice or e-way bill login; a bill-level rupee total before upload | Q-039, Q-TF-01, Q-TF-F06 / Q-SG-F13, Q-TF-F10 |
| CL-42 | (implicit) Findings correct on real data | unsourced overall; **contradicted** for GST-ITC-006 | 32 V1-V3; 90 CH-4 | Q-030, Q-NL-01, Q-NL-F09 |
| CL-43 | (implicit) IMS guidance is safe to act on | **contradicted** | "Not at risk", ₹0 impact, no Section 16(4) check, no "do not claim in 3B" (51 A6 [measured]; 32 V1-V6) | Q-031, Q-NL-F03 |
| CL-44 | (implicit) Notice work can stay out of scope | owner decision | 32; 60 proposes the opposite direction | Q-034, Q-NL-05, Q-NL-13 |
| CL-45 | (implicit) Hindi support fits Hindi and Gujarati firms | **contradicted** for the checker | No Devanagari or Gujarati text in the checker (11 Q-SG-12 [measured]); the Hindi queries are hidden (40 R2) | Q-012, Q-CH-09 |
| CL-46 | GST context (5%/18% slabs, IMS, due dates) | holds, with correction | A 40% rate and other rates also exist [verified 01 F3]; QRMP GSTR-1 is due on the 13th [verified 12 C-F8] | Q-008 |
| CL-47 | Known gaps: 17(5) 0/2; a bill entered twice not named | holds [measured] | 32; the sample report shown to CA1 has a likely-wrong 17(5) line (51 A7 [verified]) | Q-032, Q-033, Q-CH-10 |
| CL-48 | Client data never stored beyond the analysis, and never without consent | **contradicted** | Evidence rows, vendor records and query logs outlive any table; no consent step at upload (51 A4; 40 R4; 90 CH-1, CH-2) | Q-TF-F04, Q-NL-F07, Q-044, Q-NL-28 |

**Tally** [computed from the table]: holds 6 (CL-04, 07, 16, 17, 46, 47); contradicted in full or in part 17 (CL-02, 03, 06, 09, 12, 13, 14, 15, 25, 28, 30, 32, 38, 41, 43, 45, 48); unsourced 18 (CL-05, 08, 10, 11, 18, 19, 20, 21, 22, 23, 24, 33, 34, 35, 36, 37, 40, 42); owner decision 7 (CL-01, 26, 27, 29, 31, 39, 44). Check: 6 + 17 + 18 + 7 = 48.

### Numbers that remain UNSOURCED (do not say these to a CA)

| Number | Where it lives | Status |
|---|---|---|
| "34 of 34, 0 false flags" as a headline | subject L12; demo README | True only with statuses pre-marked and 22 notes excluded. Night-1 number: 10/34 [measured 12 C-F1] |
| "18 of 18" | subject; demo | 17 named + 1 shown as a month total [measured 51 A2] |
| ₹25,000-40,000 per firm per year | playbook L22, objection sheet | Unsourced for Tier-2/3 GST firms (11 K-4; 90 X-06); still in the playbook (12 C-F18) |
| ₹15,000-30,000 tiered | COMPLETE-IDEA L116 | Unsourced (01 C-5) |
| "~₹1.3L found on one sample month", "works end to end on real files" | COMPLETE-IDEA L20, L124 | Contradicted by 0 real files [measured] (01 C-9) |
| 400-500 HSN lines, about 100 buyers, "har baar" | subject L31 | One interview [claim] |
| 30-60 min per client for Table 8 | subject L32 | One interview; firm size unrecorded |
| "Error report arrives 20 minutes after upload" | pain-log L73-74 | Dropped as unsourced (11 §1); guides say about 10-20 minutes [verified secondary, 40 T12] |
| "Hosted on AWS Mumbai" | subject L18, privacy page | Code default only; production unverified (42) |
| Persona ceilings: ₹500-1,000 a month (smallgst), ₹5-15k a year (midfirm), ₹999 per notice and ₹7,999 a year (60) | 10, 20, 60 | All [estimate]; simulated |
| Staff-cost and minutes figures: ₹87/h, 60-90 min per hunt, 10 mismatches a month, 3-10.5 h data work per notice, ₹200-400/h senior cost | 10, 50, 60 | All [estimate]; the "about 1×" conclusions rest on them |
| ICAI minimum ₹15,000+ per reply (Class C) | 60 N3 | A 2020 recommended scale, not current practice |
| ₹3,000-5,000 Tier-3 notice reply fee | 60 §1.1, K6 | One vendor source plus a persona |
| DRC-01C limits (20% and ₹25 lakh) | 30 N6, 60 N8 | Sources disagree on "and" vs "or" |
| Gen GST price | 10 SG-F12, 40 T11 | Sources conflict (₹5,000 + ₹2,000 vs ₹17,000 + ₹6,000) |
| ₹7,000 a year Vyapar TaxOne | 51 ASM-047 | Single third-party source |
| Clear's INR price for CA packs | 40 T6 | Not shown publicly |
| 68,125 of 98,967 firms are proprietorships | 51 ASM-029 | [claim] playbook |
| "About 6 owner hours" to clear the owner-only blockers | 90 §5 | [computed] by the chair, but from [estimate] inputs |

---

## 3. LOAD-BEARING ASSUMPTIONS NOT "ok"

No assumption in the panel was rated plain "ok" (90 §2: 0 of 65). Below are all the load-bearing ones (register 01 D2, plus ASM-060, which 50 upgraded), then five that were not marked load-bearing but block real data or the verdict. Costs are the panel's [estimate]s.

### 3a. Load-bearing

| ID | Statement | Verdict (file) | What breaks if false | Cheapest check, cost |
|---|---|---|---|---|
| ASM-001 | The GSTR-1 mismatch is common beyond CA1 | unproven (50) | The lead pitch has no pain behind it | Ask the next 3-5 firms "which work had to be redone?" without naming GSTR-1; ₹0, inside interviews |
| ASM-002 | The portal gives no usable list of dropped bills | **likely-false** (50) | Value shrinks to "one fewer round trip"; a CA hears "no list" as a vendor who does not know the portal | Get one real error report (Q-SG-F04); 1 message to 2 h |
| ASM-003 | Teams do not use the portal's error report | unproven (50); now the main GSTR-1 assumption | The checker competes with a free government feature | Q-003 in interview, or watch one upload on the 11th; 30 min |
| ASM-004 | 2025 HSN changes did not remove the wrong-HSN failure | ok-with-conditions (50) | The HSN half of the pitch goes | Save a bad-HSN JSON in draft, never file; 1-2 h |
| ASM-005 | 34/34 carries over to real files | unproven (50); the test agrees with itself (A4) | One false flag or miss on a first real file ends trust | First real rejected file through the `portalErrors` matcher; 1 h once the file exists |
| ASM-006 | Real exports parse without hand fixing | unproven (50) | The first try fails at file load | 3 scrubbed exports; 1-2 h |
| ASM-007 | Firms will hand-mark cancelled buyers | **likely-false** (50) | 24 of 34 demo catches cannot count as value | Merged X-03 count question; 1 message to CA1 plus 1 question per interview |
| ASM-009 | The fix belongs at upload, not at Tally entry | unproven, leaning false for TallyPrime firms (50) | The right product is a Tally-side check, which is a new direction under verdict rule 4 | 1 question per interview |
| ASM-010 | Minutes per mismatch are worth paying for | unproven (50) | "Har baar" with 15 minutes lost is a nuisance, not a purchase | Ask for the last case's minutes and role; time one upload on the 11th, 30 min |
| ASM-011 | Checking, not data entry, eats capacity | unproven (50) | The hours point at OCR (not built) | Hours split question; ₹0 |
| ASM-013 | CAs give 20 + 15 minutes outside filing peaks | unproven (50) | Interviews slip | Offer fixed slots 2-8 Jan 2027; ₹0 |
| ASM-014 | Warm intros give interviews fast enough | **likely-false** (50) | Every verdict count stays near 0 | Count asks sent since 22 Nov (10 min); then 5 asks a day for 10 working days, about 6 h [estimate, 50] |
| ASM-015 | Firms let a non-CA "run it for them" | unproven (50) | Only the local checker ever sees real data | Offer 4 modes, including a CA-driven screen share (Q-015, Q-SG-F06); ₹0 |
| ASM-016 | The firm reruns the checker monthly, unprompted | unproven; unmeasurable as written (50 A5) | Row 2 stays at 0 even after good demos | Dated "use" definition (SQ-06), then a screenshot rule; 10 min |
| ASM-050 | The owner has the weekly hours | owner-call (50): 85-109 h before any build [computed there from estimates] | Something drops, and outreach drops first | Write hours a week on the scoreboard; 5 min |
| ASM-060 | Enough clients file monthly (QRMP) | unproven; upgraded to load-bearing (50) | "Monthly use" cannot reach 5 with QRMP-heavy small firms | Q-SG-20; ₹0 |
| ASM-017 | Table 8 build is useful this season | **likely-false** this season (50) | The build earns nothing before 28 Feb | Ask in January, for FY 2026-27; ₹0 |
| ASM-018 | Saved minutes become capacity the firm values | unproven (50); wage saving is below the price (50 A6) | No money to share | Q-018 plus "did you turn a client away?"; ₹0 |
| ASM-019 | Firms give honest minutes | unproven (50) | The pitch maths are fiction | Ask about one dated, recent event; ₹0 |
| ASM-020 | The ceiling is checking hours | unproven (50) | The capacity pitch misses the real constraint | Q-020; ₹0 |
| ASM-022 | 2B loader-only will not hit a pilot | **false** for self-serve (50) | No firm can "use" the app alone | Upload 2B for two demo clients through the UI; 15-30 min |
| ASM-023 | Production and the demo account work | unproven (50) | The demo fails in front of a CA | Production end-to-end run plus commit check (Q-MF-09, Q-TF-F11); about 45 min |
| ASM-027 | Firms hold ledger and 2B monthly | ok-with-conditions (50) | Summary-only clients cannot be checked | Q-027 split; ₹0 |
| ASM-028 | A monthly rhythm fits | unproven (50) | "Monthly users" stays at 0 for cadence reasons | Q-028; watch whether the first tester returns |
| ASM-053 | The owner will not drift into building | **likely-false** (51 A8) | Building replaces conversations | Weekly build-hours vs talk-hours column; 10 min a week |
| ASM-055 | CA1's words hold for other firms | unproven (51) | The pitch is tuned to one firm | Open interviews without naming GSTR-1; ₹0 |
| ASM-030 | Demo accuracy carries to real books | unproven (51); contradicted for GST-ITC-006 (90 X-08) | One wrong rupee figure ends trust | Known-answer real file, CA ticks findings; 3-5 h owner + 1 h CA |
| ASM-031 | IMS advice is safe | likely-false (51); the conditional fix is overturned by a counting error (90 AA-11) | Lost credit or interest, blamed on the tool | Switch GST-ITC-006 off for pilots, or count periods; about 1 h |
| ASM-051 | A non-CA owner can verify every finding | **likely-false** (51) | Wrong findings reach CAs | Split the work: the owner checks facts, the firm's own tick log judges treatment (90 X-07, AA-15) |
| ASM-039 | Paid tools lack the pre-upload check | unproven (51); contradicted on paper (42) | The lead feature is a commodity | 10-min trial-availability check (Q-TF-F10); interview Q-039 |
| ASM-040 | Bundle beats free 2B tools | unproven (51) | The middle item is worth ₹0 | Q-040; run one free tool on demo data, 2 h |
| ASM-041 | "One tool" excludes filing | unproven (51) | AcctQAI can never be "one tool" | Ask CA1 for the list (Q-041); 1 message |
| ASM-042 | Firms upload books to a hosted app | unproven (51); blocked by X-01 and X-02 | The hosted half never sees real data | Q-042, asked only after the data note is true |
| ASM-046 | Tally does not already cover it | **likely-false** for GSTIN (51) | Tally renewals already give it | Q-046 / X-03 count; 30 min of Tally help reading |
| ASM-047 | Firms pay a named price | unproven (51) | The 15 Jan ask has nothing to ask for | Price ladder after a real file (Q-TF-09); 1 h to decide what to say |
| ASM-048 | Spend leaves room for one more line | unproven (51) | "Why another subscription" wins | Q-048 every interview; ₹0 |
| ASM-061 | "Inside the app" and "no upload" both hold | owner-call (51) | One of the two must give | Written decision; 30 min |
| ASM-065 | Free will not anchor the price at 0 | unproven (51) | The 15 Jan ask meets "it was free" | Say a future price out loud at the first free run; ₹0 |

**Notices direction only (60 §5):** ASM-N01 (enough ITC-mismatch notices per firm) has no evidence (60 N13). ASM-N02 (data work is more than half of reply hours) has no evidence. Check: one WhatsApp line to every contact (60 §6 week 1); ₹0.

### 3b. Not marked load-bearing, but blocking

| ID | Statement | Verdict | Why it blocks | Check, cost |
|---|---|---|---|---|
| ASM-043 | Masking is complete; abroad is acceptable | **false** (51 A3; 90 CH-3) | Three public sentences are untrue while the key is set (90 X-02) | Outbound host list plus the production key check; 10 min to 1 h |
| ASM-044 | 90-day retention fits the consent rule | **false** (51; 90 CH-1, CH-2) | Every drafted consent line would be a second false statement (90 X-01) | Deletion-job check plus delete spike plus retention table; about 2 h [estimate, 42] |
| ASM-064 | Interviews and files tested count toward the verdict | **false** (51; 90 CH-9) | The owner may chase counts that do not move the row | Dated note; 5 min |
| ASM-037 | "Run it for them" fits confidentiality duties | likely-false as unexamined (51) | Careful firms refuse on professional grounds | One-page data note (true only after X-01); 2 h |
| ASM-036 | Seen as "computed, not generated" | likely-false (51) | The Terms say "AI generates SQL and summaries" (90 CH-7) | Drop queries and "AI" from the demo; reword the Terms line; 30 min |

---

## 4. OPEN ISSUES BY SEVERITY

### Blockers

The chair merged 19 blocker IDs into 11 distinct issues (90 §5) [counted there]. The synthesis adds B0 because every count starts with it.

| # | Issue | Blocks | Traces to | Who |
|---|---|---|---|---|
| B0 | Asks are not going out: 0 logged in 24 days | Every verdict count | 50 ASM-014; 12 C-F15; 90 AA-01 | owner |
| B1 | The retention story is false: no deletion job; a delete cascades only partly; query logs survive; the UI shows an "Expires" date | Any hosted real-file month; every consent line | 90 X-01, CH-1, CH-2; Q-TF-F01, Q-MF-F01, Q-NL-F07 | owner |
| B2 | "Never leaves India" and "AI never sees amounts" are false when the Groq key is set | Any firm with an IT person; trust | 90 X-02, CH-3, CH-6, CH-8; Q-TF-F02, Q-NL-F05 | owner |
| B3 | The late-filer finding counts invoices, uses day-only lateness, has no 16(4) or 3B warning, and puts ₹0 impact | The 2B half of any real run | 90 X-08, CH-4; 32 V1-V6; 51 A6; Q-NL-F01 | owner |
| B4 | Production state unverified (commit, demo account, PDF) | Every demo | ASM-023; Q-MF-09; Q-TF-F11 | owner |
| B5 | "Use" is not defined, and local use is invisible | Verdict row 2 | 90 X-05, CH-9; Q-SG-F07, Q-MF-F05 | owner |
| B6 | Owner weekly hours not written down | Everything | ASM-050; Q-SG-17 | owner |
| B7 | No price for the target segment; Terms (paid plans) and pricing page (₹0) disagree | The 15 Jan money ask | 90 X-06, CH-7, CH-8; ASM-047; Q-SG-28 | owner |
| B8 | "34/34" is an overstatement a CA will catch on night 1 | Trust at the first demo | 90 X-04; Q-SG-F01 | owner |
| B9 | No real portal error report has ever been parsed | Post-upload value; scoring any real file | 12 C-F6; Q-SG-F04 | owner, then anyone |
| B10 | GSTR-1 frequency per firm unknown | The lead pitch | ASM-001; Q-SG-01 | CA firms |
| B11 | No real file scored | Every product claim | ASM-005; Q-SG-05 | CA firm + owner |

### Major

| Issue | Traces to |
|---|---|
| 2B engine on manufacturer books: RCM, import and unregistered bills read as "not filed"; the invoice-number-only key hides non-filers | 90 X-09, CH-5; 22 R6, R7; Q-MF-F07, Q-MF-F08 |
| Terms cap liability at 3 months of fees = ₹0 while free [computed 90]; the Terms say "AI generates SQL and summaries" | 90 CH-7; Q-CH-01 |
| Pricing page claims "Blocked ITC ... flagged" while 17(5) is caught 0 of 2 [measured] | 90 CH-8; Q-CH-02 |
| Sample report shown to CA1 has a likely-wrong 17(5) statement | 51 A7; Q-CH-10 |
| Checker asks firms to "share this report with AcctQAI" (buyer GSTINs and invoice numbers) | 90 CH-6, X-07; Q-TF-F05 |
| Cancelled-buyer gap vs Tally F6 is undecided; it is one countable fact per firm | 90 X-03; Q-SG-F13 + Q-TF-F06 (merge) |
| Undated, permanent "learned cancelled" status: a month-2 false-flag risk | 12 C-F5; Q-SG-F03 |
| Demo built to show 34/34; the two smallest demo clients have 0 GSTR-1 problems; median client turnover 8.2 Cr [computed 50 D-b] | 12 C-F3; 50 D-b; Q-SG-F08 |
| PDF: no review gate, no scope line, vendor name in body; letterhead can fall back to a person's name | 20 K2, K3; 22 R2, R3; Q-MF-33, Q-MF-F02 |
| No second user per firm | 20 K1; Q-MF-20 |
| 2B attach is loader-only (a precondition, not the binding blocker) | ASM-022; 90 X-12 |
| Data note must exist before the first real-file meeting; second-CA review withdrawn | 90 X-07, AA-15; Q-NL-F06 |
| Interview time overflow: four roles each added a "must ask" block | 90 X-11; Q-NL-F10 |
| QRMP share unknown; Oct-Dec GSTR-1 is due 13 Jan; Jan-Mar is due 13 Apr, after the verdict [computed 12 C-F8] | ASM-060; Q-SG-20 |
| Playbook still carries ₹25-40k, "verify every finding", "stored in India" | 12 C-F18; Q-SG-F09 |
| Field note printed an unasked hypothesis ("the firm is full") as a finding | 50 D-a |
| CA1's objections ("the notice will tell us anyway"; "ITC can be claimed later") are missing from the subject | 01 C-14 |
| CA1's promised file not sent in 24 days, never treated as data | 90 Q-CH-08 |
| Owner's unit economics never computed: at ₹12,000 a year, 10 paying firms per ₹10,000 a month of income [computed 90] | 90 Q-CH-05 |
| Can the owner issue a valid invoice to a CA firm? | 90 Q-CH-03 |
| Tenant isolation untested, though the assistant promises it | 90 Q-CH-04 |
| End client's consent: engagement letters never asked about | 90 Q-CH-07 |

### Minor

| Issue | Traces to |
|---|---|
| No Hindi or Gujarati a customer can reach | CL-45; 90 Q-CH-09 |
| PDF exports the latest-started run, not a chosen month | Q-MF-F03 |
| Findings name "Finance Manager" as owner in a CA firm's tool | Q-NL-F11 |
| HSN master refresh rule and "as of" date | Q-TF-F12, Q-TF-26 |
| 60 findings for 18 causes (3.3 each) [computed 20 K15]: manager review load | Q-MF-F04 |
| Juniors who press upload on the 10th are never interviewed | 90 Q-CH-06 |
| GSTN may move Table 12 checks to blocking; advisories read only to Feb 2026 | 12 C-F12; 90 Q-CH-12 |
| GSTR-1A lets a dropped bill be added before 3B, which weakens the money risk | 50 ASM-063 |
| Diwali-week deadline clashes | 10 SG-F7; Q-SG-33 |

---

## 5. THE DIRECTIONS COMPARED

### 5.1 What the simulated room said (hypotheses only; each one's test is in brackets)

The owner's actual question was what CA firms would say in a room. Below is the panel's best guess, to be replaced by real answers.

| Firm (simulated) | Pain they would call real | What they would call "normal work" | What they might pay | What they would reject | What they need before any client data |
|---|---|---|---|---|---|
| **Small GST proprietor, Tier-2, 150 clients** (10, 11, 12) | The 10th-night queue: one stuck client delays the rest (Q-SG-27) | The GSTR-1 hunt itself: "10-12 nights a year, maybe 10 of 150 clients" (Q-SG-01) | ₹500-1,000 a month for the whole office [estimate], not more than the Tally renewal; per-client pricing is a non-starter; one-time fee possibly (Q-SG-28, Q-SG-29) | Hand-marking 100 buyers; uploading a ledger; one false flag on a known file; a call on the 10th, 11th, 19th or 20th, or in December; one more login that does not file | Local only. "Agree with the portal on my last rejected file." |
| **Mid-size multi-partner firm, 25 staff** (20, 21, 22) | Teaching articles the same 2B and Table 8 method every year; partner review | Monthly GST work is a side activity next to audit | ₹5-15k a year for a season tool [estimate], only after testing on last year's filed returns; no per-client price | The PDF as built (no review, vendor name, no scope line); single login; no Excel export | Written answers to IT: where data sits, who sees it, when it is deleted, what leaves India, an agreement, founder continuity |
| **Notices / litigation CA** (30, 31, 32, 60) | Rebuilding which invoice was in which 2B for an old year (VLOOKUP day) | The law and the writing | Per notice, about ₹999 [estimate]; an adversarial Tier-3 voice says that is a quarter of a ₹3-5k fee | One wrong rupee in an annexure; "AI writes your reply"; data kept longer than said | Closed notices only; no live-dispute data to someone met on WhatsApp |
| **Tech-forward metro firm, pays for Clear** (40, 41, 42) | None this week that their tools fail at; default is to ignore | 2B matching, IMS, GSTIN status (tools do it) | Price is no objection at ₹62-100 per client per year [computed from the ₹25-40k claim at 400 clients]; vendor review, training and one more login are | A ledger upload before trust; noise; the owner present for every run; the words "AI" or "Hindi chat" | A verifiable checker (hash or source), no IT approval needed; certificates |

**What every simulated firm said in some form** (hypotheses):

1. "Show me on **my own last file**, with nothing pre-marked."
2. "Local, no upload" is the strongest sentence the product has.
3. Price is anchored on the Tally TSS renewal (₹4,500-13,500 a year [verified, 10 SG-F11]) and desktop GST utilities (about ₹5,000 [verified, sources conflict]).
4. "AI" is a word that lowers trust in numbers.
5. One wrong figure ends it.
6. "One tool" means the place where I file, and AcctQAI never files.

### 5.2 Directions

| | D0 Do nothing (stop building and pitching; let 28 Feb land) | D1 = D3 for this window: local GSTR-1 checker as the real-data front door, hosted half after fixes | D2 Notice evidence first (60) | D5 Mid-firm "one method for the team" (20 §4) |
|---|---|---|---|---|
| Evidence today | n/a | 1 warm interview whose note contradicts itself; 10/34 on night 1 [measured]; 17/18 named [measured] | None; field note question A never answered; no notice counts (60 N13) | Simulated persona only |
| First real result | Verdict row 3 by default (0 paying, 0 users [claim]) | Days after one real error zip and one sit-in or screen share | Closed-notice working 8-15 Jan at the earliest [claim, 60 §6] | Months; multi-user, review gate and Excel export are unbuilt |
| Defensibility | n/a | Low to lowest: one forwardable HTML file; F6, Gen GST and Clear claim overlap. Possible edge, untested: a bill-level rupee total before upload | Low: Vyapar TaxOne claims annexures (60 N12) | Low to medium; incumbents not checked |
| Reuse of measured work | None | All of it, but the 2B half carries X-08 and X-09 | The 2B engine monthly only; needs 3B vs 2B; late filer not reusable as is (90 X-08) | Practice page and PDF, both single-login with no review |
| Verdict route | Row 3 | Row 2 (use) if defined; row 1 if paid | Payment row; "monthly use" near closed (60 §8) | Out of window |
| Cash cost | ₹0 | ₹0 plus travel if in person (uncosted, 12) | ₹0 if by hand; 3-5 owner h per working [estimate, 51] | ₹0 for interviews only |

**At the interview stage, D1, D2, D3 and D5 are one script** (90 §3; 60 §8: adding the notice block costs about 5 min per interview [estimate]). They split only at "what do I show and what do I charge for". D4 (metro firms as a referral channel) is a distribution question inside any direction, not a direction.

**The assumptions that decide between them**

1. **ASM-014: do asks go out?** If not, every direction ends at D0's result.
2. **ASM-001 + ASM-003 + the merged X-03 count.** Is there a GSTR-1 pain left once the portal's report and Tally F6 are counted? This decides whether D1/D3 has anything to sell.
3. **ASM-042 plus the B1-B3 fixes.** Will firms put books in the hosted app once its data statements are true? This decides whether D1 differs from D3 at all within 74 days.
4. **ASM-N01 + ASM-N02.** Are there enough notices per firm, and is data work more than half the reply hours? This decides D2.

Segment and price (Q-SG-20 QRMP share, Q-TF-19 "do you already pay for a pre-upload tool", Q-SG-28 spend and ladder) decide *whom* the chosen direction is sold to (90 X-10).

### 5.3 What to pitch and what to build: the ranking the subject asked for (conditional, not a plan)

**Pitch, ranked:**

1. **"Know before you upload, upload once."** The local checker on the firm's own last rejected file, nothing pre-marked, run on their laptop or by screen share with the CA driving. Say plainly: "10 rule-based checks; a cancelled buyer is caught once its status is known; tested on generated data only."
   - Why first: it is the only piece that passes every simulated firm's data test (5.1), and it needs no hosted fix.
   - Pitch it only to firms that say they have no pre-upload check and do not run F6 (X-03).
2. **Not a pitch, a question:** the notice block (three questions, section 6.3). Pitch notices only if the D2 gate passes.
3. **Do not pitch now:**
   - "whole month in one place" (AA-02; CL-28 contradicted for tool-paying firms)
   - ₹25-40k (X-06)
   - "34/34" (X-04)
   - "month 2 is the real saving" (AA-06)
   - Hindi queries and "AI" (AA-18, ASM-036)
   - "never leaves India" (X-02)
   - duplicate payments to GST-only firms (ASM-026)
   - the Health Check PDF as built (CL-13)

**Build, ranked:**

0. **No new feature** until the first tests in section 6 report. This is the owner's own rule ("evidence before building"), and ASM-053 is likely-false (51).
1. **Corrections, not features** (owner-only; about 6 h [computed in 90 §5 from estimates]):
   - make the retention statements true, or the code (B1)
   - make the India and AI statements true, or the key setting (B2)
   - switch off or fix GST-ITC-006 (B3)
   - remove the public overstatements: pricing 17(5), Terms, sample report, checker share line, 34/34 (B8, majors)
2. **Conditional:** the client-specific 2B screen, only after 1 is done *and* a real firm agrees to a hosted month (90 X-12).
3. **Conditional:** a way for the checker to take buyer status from an existing source (for example a status list import, or Tally's validated status if the export carries it), only if the X-03 count shows firms without F6 or a login (51 ASM-059; 50 ASM-007).
4. **Not now:**
   - checker inside the app (AA-04)
   - GSTR-9 Table 8 (AA-03; ask in January for next year)
   - notice annexure tooling (AA-16; 14-20 build days [computed in 60] exceeds the window)
   - multi-user and review gate (D5)

---

## 6. CHEAPEST TESTS, ranked by information per owner hour

Pass bars are written here, before any test runs. Every threshold is an [estimate] chosen by the panel, not a fact.

### 6.1 Owner alone, no money

| # | Test | Cost [estimate] | Pass bar (written now) | What it settles |
|---|---|---|---|---|
| T1 | Count CA asks sent 22 Nov-16 Dec, by channel, and replies | 10 min | Written count exists. If under 10 asks were sent, the interview gap is a sending problem, not a response problem | Cause behind ASM-014 (B0) |
| T2 | Write three dated notes in the verdict file: the "use" definition (SQ-06), weekly hours (SQ-08), which counts decide the row | 20 min | All three notes are dated before any firm runs anything | B5, B6, ASM-064 |
| T3 | Production check: which commit is live; log in as the demo account; run one investigation, the practice page and the PDF on a phone hotspot | 45 min | Live commit is at or after 2ac7c65; all three screens complete; brand name set on the PDF | ASM-023, B4, Q-TF-F11 |
| T4 | Retention truth: look for any deletion job; delete one demo connection; search for that client's names, GSTINs and evidence rows | 1 h | Every row left over appears in a written retention table, or nothing is left | B1, ASM-044, X-01 |
| T5 | Outbound host list for one investigation run, and a check of whether the production Groq key is set | 30-60 min | Every customer-facing sentence about India, AI and masking matches the list | B2, ASM-043, X-02 |
| T6 | Public-sentence audit: pricing, privacy, Terms, assistant, sample report, checker share line, field note, playbook | 1 h | Zero sentences the code does not back (Q-CH-02) | B8 and majors; ASM-036 |
| T7 | Checker: re-run the demo with nothing marked, pick a client a small firm would believe (Q-SG-F08), and run the wifi-off plus network-tab test (Q-045) | 20 min | At least one non-cancelled-buyer catch on a believable client; 0 network requests | CL-03 demo honesty; CL-04 at runtime |
| T8 | Upload 2B for two demo clients for the same month through the UI | 15-30 min | The second run completes | ASM-022 |
| T9 | Late-filer spikes on generated data: a QRMP supplier filing on the 13th; a supplier two months late on the 5th (Q-NL-F02). Or simply switch GST-ITC-006 off | 1 h | Labels match the 2B window, or the finding is off for pilots | B3, ASM-031 |
| T10 | 2B engine spikes on a scratch copy outside the repo: add RCM, import and unregistered bills; add an invoice-number collision across suppliers (Q-MF-F07, F08) | about 2 h | No "not filed" finding for purchases that can never be in 2B; the non-filer is still flagged | X-09, CL-08, ASM-030 |
| T11 | Desk: do Gen GST or Clear offer a free trial that accepts an import (Q-TF-F10)? Any GSTN advisory on GSTR-1 validation after Feb 2026 (Q-CH-12)? | 40 min | Written yes or no for each | ASM-039; regulatory risk |

### 6.2 Needs one other person, no money

| # | Test | Cost [estimate] | Pass bar | What it settles |
|---|---|---|---|---|
| T12 | One WhatsApp to CA1 with four short questions: (a) whole file rejected, or "Processed with Error" with some bills missing? (Q-SG-F05 / Q-TF-F09); (b) Tally version, and do they run F6 (Q-007); (c) what "everything in one tool" lists (Q-041); (d) what stopped the promised file from being sent (Q-CH-08) | 10 min owner | Any answer to (a) and (d). "Processed with Error, and nobody opens the report" keeps ASM-003 alive. "F6 runs fine" weakens the lead | X-04, ASM-002/003/007/041, ASM-015 |
| T13 | Get one real portal error report (zip), scrubbed, from any firm or public forum post that shows the layout | 1-2 h | The reader parses it with no edit | B9, CL-06 |
| T14 | Send 5 asks a day for 10 working days (from 2 Jan, outside the GSTR-9 rush); offer fixed slots 2-8 Jan; tag each ask "plain / field note / deck" | about 6 h over 2 weeks [estimate, 50] | At least 5 interviews booked by 15 Jan [threshold] | ASM-014, ASM-013, ASM-054 |
| T15 | The interview card below, in the next 3-5 interviews | 20-25 min each | See the bars in section 1 ("What evidence would move it") | ASM-001, 003, X-03, 060, 018/020, N01/N02, 041, 042, 047/048 |
| T16 | First real file: the firm's own last rejected month, nothing marked, CA drives (screen share or sit-in) | about 2 h plus travel if in person (uncosted) | Checker names at least the invoices in the portal's error report before upload, with 0 false flags the CA rejects | B11, ASM-005, ASM-006 |
| T17 | Closed-notice ask: one already-decided notice with the books used (60 §6 week 3); only if T15 shows notice volume | 3-5 h by hand [estimate, 51] | The working explains at least 60% of the rupee gap, with no figure the CA calls wrong [threshold, 60] | D2, ASM-N01, N02, ASM-030 |

Not ranked high: saving a bad-HSN JSON in draft on a real GSTIN (Q-004). It needs a GSTIN the owner may not hold, and it must never be filed.

### 6.3 The interview card: one question per deciding assumption, usable as-is

Order follows the pain-log rule: no feature is described before the show step. If time runs out, drop from the bottom; everything dropped goes to a follow-up message (90 X-11).

1. **(ASM-001, ASM-055)** "Pichhle mahine ek client ka poora kaam step by step bataiye. Kaunsa kaam dobara karna pada?" / "Walk me through one client's work last month, step by step. Which work had to be done twice?" *(Do not say GSTR-1. Wait.)*
2. **(ASM-001, ASM-010)** If GSTR-1 comes up: "Pichhle 3 mahine mein kitne clients ka GSTR-1 upload ke baad match nahi hua? Last wale mein kitne minute lage, kisne kiya?" / "In the last 3 months, for how many clients did GSTR-1 not tie after upload? The last one: how many minutes, and who fixed it?"
3. **(ASM-002, ASM-003, X-04)** "Portal ne kya dikhaya: 'Processed with Error', ya upload ho gaya par total nahi mila? Error report download karte ho?" / "What did the portal show: 'Processed with Error', or did it upload and the totals not match? Do you download the error report?"
4. **(X-03, ASM-007, ASM-046)** "Kitne clients ke e-way bill ya e-invoice login aapke office mein hain? Tally mein F6 se buyer GSTIN check chalaya hai?" / "For how many clients does your office hold the e-way bill or e-invoice login? Have you run Tally's F6 GSTIN check?"
5. **(ASM-060)** "GST clients mein kitne monthly, kitne quarterly (QRMP)?" / "Of your GST clients, how many file monthly and how many quarterly?"
6. **(ASM-018, ASM-020)** "Agar kal 20 naye GST clients aayein, le paoge? Nahi toh kya rokega: staff, time, ya fee?" / "If 20 new GST clients came tomorrow, could you take them? If not, what stops you: staff, time or fees?"
7. **(ASM-N01, ASM-N02)** "Pichhle 12 mahine mein clients ko kitne GST notices aaye? Last notice ke reply mein kitna time purana data dhoondhne mein gaya, kitna likhne mein?" / "How many GST notices did your clients get in the last 12 months? On the last reply, how much time went on finding old data, and how much on writing?"
8. **(ASM-041)** "'Ek tool mein sab' matlab kaunse kaam? List bataiye." / "When you say 'everything in one tool', which tasks? Please list them."
9. **(ASM-042, ASM-015, Q-CH-07)** "Client ka data kisi software ya bahar ke vyakti ko dikhane se pehle kya chahiye: client ki permission, NDA, kuch aur? Aap khud apne laptop pe chalaoge, ya screen share pe?" / "Before client data goes into any software or to an outside person, what do you need: the client's permission, an NDA, something else? Would you run it on your own laptop, or on a screen share?"
10. **(ASM-047, ASM-048, Q-TF-19)** "Abhi software pe saal ka kitna jaata hai, kaun kaun se? Kisi tool mein upload se pehle GSTR-1 check aata hai?" Then, only after a real-file run: "Ye kaam poori team ke liye, saal ka 5 hazaar, 15, ya 30: kaunsa theek, kaunsa nahi?" / "What do you spend on software a year, and on which tools? Does any of them check GSTR-1 before upload?" Then, after a real file: "For the whole team, per year: 5,000, 15,000 or 30,000? Which is fine, and which is a no?"

**Show step** (only after these questions): the firm's own last rejected file if they brought it, with nothing marked. Otherwise the demo client chosen in T7, with nothing marked, saying "generated data".

---

## 7. OWNER QUESTIONS

The first four decide the direction. The synthesis recommends but does not decide.

**SQ-01. Which direction do the next interviews test?**
- Options: (a) D1/D3 only, the local checker as the front door. (b) D1/D3 with the 3-question notice block added (the combined script). (c) D2, notices first. (d) D0, stop and let 28 Feb land.
- Consequences: (a) leaves the notice question unanswered for another round. (b) costs about 5 min per interview [estimate, 60 §8] and no code. (c) trades the "monthly use" row for the payment row and needs a dated scoring note under verdict rule 4 (60 Q-N11). (d) gives verdict row 3 for certain.
- Recommendation: (b). It keeps both doors open at the lowest cost and lets real answers, not this panel, decide (5.2).

**SQ-02. Which firms are asked first, and are they scored apart?**
- Options: (a) Tier-2/3 tool-less proprietors only. (b) All kinds, scored apart: at least 3 tool-paying and 3 tool-less firms (Q-TF-19). (c) Metro firms as a referral channel only.
- Consequences: (a) matches the stated target, but has the lowest price ceiling and the QRMP problem. (b) is the only way to settle X-10. (c) gives introductions, not buyers.
- Recommendation: (b). The willingness-to-pay vs product-gap contradiction (90 X-10) can be settled only by comparing segments.

**SQ-03. Until B1-B3 are fixed, does any real client data go anywhere except the local checker?**
- Options: (a) Local checker only. (b) Hosted app with a consent note now.
- Consequences: (b) means the note would contain a false statement (90 X-01, X-02).
- Recommendation: (a). The chair ruled this is forced, not chosen, until the fixes exist (90 X-01 option c).

**SQ-04. Retention: change the code or change the words?**
- Options: (a) Build or confirm a deletion job and a full delete path. (b) Rewrite every 90-day sentence (privacy page, assistant, connections "Expires" date, playbook) to describe what the code does. (c) Both.
- Consequences: (a) costs build hours. (b) may still breach the owner's own "never stored without consent" rule, because evidence rows and query logs persist (51 A4).
- Recommendation: do (b) now, since it is wording only. Decide (a) after T4 shows what is left behind. The owner's decided rule is the test either way.

**SQ-05. AI in the hosted product: keep the LLM summary or turn it off?**
- Options: (a) Unset the Groq key for the deployment and drop "AI" from the pitch. (b) Keep it, fix the tokeniser for numeric JSON fields, and state "masked text goes to a US provider" in one plain line.
- Consequences: (a) costs customers nothing they can reach today, because queries are hidden (90 X-02), and it removes a distrust word (5.1). (b) keeps a feature no firm has asked for.
- Recommendation: (a) for the pilot window, because it is the cheaper way to make the public sentences true. The outbound host list (T5) comes first either way.

**SQ-06. What counts as "use" for the verdict?**
- Options: (a) A screenshot of the checker's summary bar, sent by the firm, counts. (b) An app run counts if the owner loaded the 2B and the firm pressed Run. (c) Neither, so only payment moves the row. Also decide "twice" (L21) vs "every month" (L18).
- Consequences: without a dated note before the first firm runs anything, the count will be argued after the fact (verdict rule 5).
- Recommendation: decide and date it before any real file. The synthesis does not pick, because this is the owner's scoring rule.

**SQ-07. Which price, if any, is said out loud before 15 Jan?**
- Options: (a) No number; ask the ₹5k / 15k / 30k ladder after a real file. (b) A time-boxed founding price ("free until 28 Feb, then ₹X"). (c) Per notice (D2).
- Consequences: ₹25-40k must not be said to Tier-2/3 firms (90 X-06). The Terms (paid plans) and the pricing page (₹0) must agree before any firm reads them.
- Recommendation: (a), plus fix the Terms/pricing mismatch, because no file sources any number for the target segment.

**SQ-08. How many hours a week until 28 Feb, and what share goes to building?**
- Options: write a number, with a build cap (for example 0 h a week until T1-T6 are done), or no cap.
- Consequences: the panel's rough load is 8-10 h a week before any build [computed in 50 ASM-050 from estimates]. Without a cap, history says outreach drops (ASM-053).
- Recommendation: write both numbers on the scoreboard this week, because this costs 5 minutes and every other plan step depends on it.

**SQ-09. The late-filer finding for pilots: switch it off or fix the counting?**
- Options: (a) Off, so every gap shows as "at risk". (b) Count distinct periods and test against the 2B window, plus a 16(4) and "do not claim in 3B" line.
- Consequences: as built, it prints a wrong count under the firm's name (90 X-08).
- Recommendation: (a) for the window, because it takes about 1 h. (b) only if a firm values the late-filer advice (Q-NL-20, Q-NL-02).

**SQ-10. Will the 34/34 claim be restated and the demo run with nothing marked?**
- Options: (a) Restate everywhere as "10 rule-based problem types; cancelled buyers once status is known; generated data", and run the demo unmarked. (b) Keep 34/34 with a footnote.
- Consequences: (b) is a known overstatement that a CA will see on night 1 (12 §5 persona line).
- Recommendation: (a). The trust cost of (b) is the failure mode every simulated firm named.

**SQ-11. "Run it for them": which modes are offered, and what is written down first?**
- Options: (a) Four modes: own laptop; screen share with the CA driving; sit-in; scrubbed file sent. A one-page "what I see, keep, delete" note is ready before the first real-file meeting, and the checker's "share with AcctQAI" line is removed. (b) Sit-in default, with an NDA drafted only when 2 CAs ask.
- Consequences: (b) puts the owner in custody of client data with no written terms (90 X-07; ICAI disclosure rule [verified in 51]).
- Recommendation: (a), with the note written only after T4 makes it truthful.

**SQ-12. Live notices or closed notices only?** (only if SQ-01 includes notices)
- Options: (a) Closed notices only. (b) Live notices, if a CA in the firm checks every line, there is written client consent, and the owner can commit 48 h.
- Consequences: a wrong working in a live dispute is not recoverable (60 K8).
- Recommendation: (a) until one closed-notice working passes the 60% bar.

**SQ-13. Money: what monthly income must this reach by when, and can the owner invoice a CA firm today?**
- Options: write a target, or treat the 28 Feb verdict as a thesis test only.
- Consequences: at ₹12,000 a year, each ₹10,000 a month of income needs 10 paying firms [computed 90 Q-CH-05]. Verdict rule 3 needs an invoice-ready setup by 15 Jan (90 Q-CH-03).
- Recommendation: write the number now, because it decides whether a ₹500-1,000-a-month segment can ever be the business, even if it passes the verdict.

**SQ-14. Stop rule for reviews.**
- Options: (a) No new review panel or new asset until T1-T6 are done and at least 5 real interviews are logged. (b) One more review after the first real file. (c) Review again as needed.
- Consequences: this panel produced 259 question IDs [computed 90 §5] against 0 field tests [counted 90 §5], which is the ASM-053 pattern. A new round would repeat it.
- Recommendation: (a). The next useful input is a real CA's answer, not another simulated one.

---

## 8. WHAT THIS REVIEW DID NOT COVER

- **Any real CA.** All four firm types are simulated. No interview, call or message took place during the panel. CA1's single interview is the only customer evidence, and it was read only through the panel's citations.
- **Production.** No panel file could see the live site, its commit, its region, its environment keys or its logs. Every code fact describes the repo, which may differ from what a CA sees (42 scope note; T3).
- **Work outside the repo.** Asks sent by phone or in person, any server jobs, the AWS bill and cash position were invisible (51 A8; ASM-052 owner-call).
- **The portal itself.** No upload, draft save or real error report was tested. Portal behaviour comes from secondary guides [verified as guides, not as behaviour].
- **Incumbents in use.** No trial of Tally F6, Gen GST, Clear, GSTHero, Vyapar TaxOne, Optotax, SPEQTA or the free 2B tools was run. Their capabilities are vendor claims. The baseline's own competitor list (Optotax, SPEQTA, HelloBooks, audit tools) was outside the context list (01 C-8).
- **Legal.** The ICAI rules on a CA endorsing software (Q-NL-24), DPDP processor duties from about May 2027 [verified timeline, 20 K14], whether the Terms hold up, and whether the owner can lawfully invoice were raised but not reviewed by anyone qualified.
- **Tax-audit season and Clause 44** (01 C-12), the SME-direct path (closed by owner decision, 01 C-11) and the "client pays the CA for a health check" theory (01 C-10) were not examined in depth.
- **Juniors and end clients.** The people who press upload on the 10th, and the businesses whose books these are, were never personas (90 Q-CH-06, Q-CH-07).
- **Language in use.** Whether a Gujarati-speaking junior completes a checker run alone on the English screen (Q-CH-09) is untested.
- **The synthesis itself.** It did not re-run any web search or code check. It relies on the panel files' citations and the chair's rulings, and it did not re-read the baseline files directly. Of the 170 critic questions, 157 remain open [computed 90 §5]. They are archived as reference, not as a to-do list (90 §5 recommendation).
