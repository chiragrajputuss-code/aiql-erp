# 90 Chair: contradictions, audit conflicts, directions, blind spots, review load

Chair of the simulated CA-firm panel. Written 2026-12-16.
Read in full: `00_subject.md`, `01_register.md`, `10/11/12_smallgst`, `20/21/22_midfirm`, `30/31/32_notices`, `40/41/42_techfirm`, `50_audit_1.md`, `51_audit_2.md`, `60_alt_notices-first.md`, plus `outreach/90-day-verdict.md` for the verdict wording. Nothing in the repo was changed.

**SIMULATION WARNING.** Every "a CA firm wants / would pay / would reject" in this panel, including anything quoted below, is a SIMULATED persona's hypothesis. It is never customer evidence. The customer evidence is still exactly one warm interview (CA1). That did not change during this panel. The owner asked what CA firms "would really want if someone simply asked them". **No CA firm was asked anything during this panel.** Everything below is about what to ask, what to fix first, and which claims the product cannot back yet.

**Tags.** [measured] = measured facts given to the panel, or a repo check (file and line given). [verified] = web, URL given in the file cited. [computed] = arithmetic shown. [estimate] = a labelled guess. [claim] = from the subject, baseline or a panel file, not checked by the chair.

---

## 0. Chair's own checks (cheap, read-only, run today)

I re-checked the code and text facts that two or more files disagreed about. Each one below settles a contradiction in section 1.

| # | What I checked | Result | Source |
|---|---|---|---|
| CH-1 | Does any code delete uploaded tables at 90 days? | No. `expiresAt` is **written** at upload (`apps/web/src/app/api/internal/connections/confirm-upload/route.ts` L121, L138, L149) and **displayed** to the customer ("Expires <date>", `apps/web/src/app/(dashboard)/connections/page.tsx` L87; days left, `connections/[id]/page.tsx` L31). Nothing in `apps/web/src` or `packages` reads it to delete anything. A job outside the repo is still possible (Q-TF-F01) | [measured] grep |
| CH-2 | What does "delete connection" remove? | The handler (ADMIN only) drops `uploadedFile.tableName` and deletes the connection (`connections/[id]/route.ts` L20-38). Schema: `InvestigationRun.connection` and `InvestigationFinding.run` have `onDelete: Cascade` (`schema.prisma` L426, L474). `QueryLog.connection` has `onDelete: SetNull` (L525), so query logs survive. Runs whose `connectionId` is null survive. | [measured] code read |
| CH-3 | Are bare amounts masked before the LLM call? | The flag `tokeniseAmounts: true` is on (`packages/tokeniser/src/types.ts` L73). But amount detection is by pattern. It needs a word like "amount", "total" or "rupees" next to the number, or a currency format (`amount-normaliser.ts` L74-77). A JSON field such as `"impactRs": 420000` matches none of these. So 51 A3's run (bare amounts left in clear text) and 42 X7 (the flag is on) are both true. The masking does not cover this case | [measured] code read |
| CH-4 | Late-filer rule: periods or invoices? | `observations = dated.length`, where `dated` is every 2B row (invoice) for that supplier (`packages/doc-parsers/src/gstr-2b/filing-behaviour.ts` L72-75). "Late" = `d.getDate() > 11`, with the month ignored (L48-50). The text shown to the CA says "periods" (L99-101) | [measured] code read |
| CH-5 | 2B match key | `groupByInvoice` keys on `normalizeInvoiceNo(row.invoiceNo)` only, with no supplier GSTIN (`packages/doc-parsers/src/reconciliation/gl-gstr2b.ts` L24-28) | [measured] code read |
| CH-6 | Two customer-facing lines raised by techfirm | The assistant answer says "Your data never leaves India" (`apps/web/src/lib/assistant/answers.ts` L189). The GSTR-1 checker says "Please share this report with AcctQAI so the checker learns that rule" (`tools/gstr1-check/page.html` L220) | [measured] |
| CH-7 | Terms page (no panel file read it) | It describes the product as answering "plain-English queries" and says "AcctQAI uses AI to generate SQL queries and financial summaries" (`apps/web/src/app/terms/page.tsx` L44, L86). It names three paid plans billed monthly or annually (L45). It says you may analyse "your own organisation's GL data", and it addresses "CAs, CFOs, and accountants" (L44, L55). **Liability is capped at fees paid in the 3 months before a claim** (L91). | [measured] |
| CH-8 | Pricing page (no panel file read it) | Price shown: ₹0 (`apps/web/src/app/pricing/page.tsx` L120). It claims "Blocked ITC ... flagged" (L27), while 17(5) is caught 0 of 2 [measured]. It claims amounts are "never exposed to any AI model" and the AI "never sees your real names or amounts" (L28, L35). It lists "Month-end close & flux analysis" (L20) | [measured] |
| CH-9 | Verdict wording on "use" | Row 2: "5+ firms use it **every month**". Definition below the table: "Use = ran it on real client data **at least twice**, without being asked" (`outreach/90-day-verdict.md` L18, L21). Both are in the file | [measured] |
| CH-10 | Last commit | `94560a8`, 29 Nov 2026, "changes for real data". There is no commit after CA1's meeting week apart from this one. The production state is unverified [measured fact given to the panel] | [measured] git log |

Arithmetic from CH-7 and CH-8: the liability cap is 3 months of fees × ₹0 a month = **₹0** [computed]. A partner who reads the terms will see that the vendor carries no liability for a wrong finding while the product is free.

---

## 1. Contradictions between disciplines

Each row gives both sides with file and ID, the chair's check, a **ruling** (where the evidence allows one), the consequence, and the options left.

### X-01. What is kept, for how long, and what a delete removes
- **Side A.** 21 Q-MF-24 tells the owner to write "uploaded tables are kept 90 days, then deleted". 41 Q-TF-06 says deleting a connection leaves findings and their evidence rows behind, and proposes a consent line on that basis. 31 Q-NL-28 option A says "findings are kept until you delete them". 20 K7 and 21 X4 say that 90-day deletion makes an annual Table 8 view impossible without re-upload.
- **Side B.** 22 R5: evidence rows have no expiry and go only with the connection or the org. 32 V10: the cascade is partial; runs with no connection survive; CLAUDE.md principle 7 says findings are "never deleted". 42 X1: no code deletes anything at 90 days. 42 X2: findings cascade with the connection. 42 X3: workspace tables are not dropped.
- **Chair check.** CH-1 and CH-2.
- **Ruling: Side B holds; every author-side wording is wrong in at least one part.** Here is what is true in the repo today (production is unverified): raw upload tables are **not** deleted automatically, yet the customer sees an "Expires" date. An ADMIN delete drops the upload table and cascades to that connection's runs, findings and vendor records. Query logs survive any delete. Runs with no connection survive. Other workspace tables may survive (42 X3; the chair did not verify this one).
- **Consequence.** For a firm's IT person, the "Expires" date on the screen is a live false statement, not just loose wording. Every consent line drafted in 21, 31 and 41 would add a second false statement. The Table 8 re-upload argument (20 K7) is moot: retention is longer than claimed, not shorter, and Table 8 is dropped anyway (21 X4).
- **Options.** (a) Find or run the deletion job (Q-TF-F01, 30 min [estimate, 42]), then run the delete spike (Q-NL-F07 / Q-TF-F03, 30 min [estimate]) and write the retention table (Q-TF-F04). (b) Change every 90-day sentence (privacy page, assistant, connections page, playbook) to match what the code does. (c) Until (a) or (b) is done, real client data goes only through the local checker. **(c) is forced, not chosen**, until (a) or (b) exists.

### X-02. Do amounts reach the LLM, and does "AI off" keep everything in India?
- **Side A.** 42 X7: amounts are masked by default. 31 K4 option (a): switch off the investigation LLM, it costs ₹0, and nothing leaves AWS Mumbai. 41 Q-TF-05 offers the same "AI off" fix.
- **Side B.** 51 A3 ran the tokeniser: bare amounts in the investigation digest go out in clear text. 32 V8: the shared `GROQ_API_KEY` also switches off the query LLM. 42 X6: "AI off" applies to the whole deployment. 42 X4: the assistant tells customers "never leaves India". 41 A4 and 42 X5: Groq reports no India site [verified in those files].
- **Chair check.** CH-3 explains why A and B are both true. CH-8 adds the pricing page's "never sees your real names or amounts".
- **Ruling.** ASM-043 stays **false** (51). 32's side-effect objection is real but small: the query feature is hidden from customers (40 R2, 41 K1), so switching the key off costs customers nothing they can reach today. It also cannot be "nothing leaves Mumbai" yet, for two reasons: the outbound host list was never made (Q-NL-F05), and the Mumbai region itself is unverified on production (42 CL-15).
- **Consequence.** Three customer-facing texts (the assistant, the pricing page, the playbook's "stored in India") say something the code does not do when the key is set.
- **Options.** (a) Unset the key for the deployment and remove the "AI" lines from the pitch. (b) Keep it, fix the tokeniser for numeric JSON fields, and state the US/abroad half in one plain line. Either way, the outbound host list comes first.

### X-03. Who already catches the cancelled buyer GSTIN (24 of the 34 planted GSTR-1 problems)
- **Side A.** 50 ASM-007: likely-false that firms will hand-mark status, because Tally F6 fetches it. 41 K7 concedes the checker is "behind Tally F6 and Gen GST". 51 ASM-046: likely-false for GSTIN status.
- **Side B.** 42 K7 marks the concession "partly contradicted". Gen GST says its list comes "from the existing records", which is not a live fetch (X16). Tally's check needs an e-Invoice or e-Way Bill login (X14). The checker learns cancelled buyers from a portal rejection (X9). So 42 proposes clients without either login as a real gap (Q-TF-F06).
- **Side C.** 12 C-F10: an e-way bill is needed above ₹50,000 consignment value [verified there], so the goods traders who have the GSTR-1 pain likely hold that login [estimate]. 12 C-F5: a learned status is stored undated and permanent, so the "month 2 saving" carries its own false-flag risk.
- **Ruling.** B's "no-login gap" and C's "the login likely exists" are both [estimate] and point in opposite directions. They reduce to **one countable fact per firm**: for how many GST clients does the CA's office hold e-Way Bill or e-Invoice credentials **and** run F6? **Merge Q-SG-F13 and Q-TF-F06 into one interview question.** Separately, 42's "for" point (the checker learns from a rejection) is weaker than it reads, because of C-F5.
- **Consequence.** Until that count exists, the 24 cancelled-buyer catches cannot be counted as product value. The night-1 number is 10 of 34 [measured]. Two independent methods agree on it: 12 C-F1 re-ran the checker with nothing marked, and 51 A1 grouped the answer key by `caughtBy`.

### X-04. What the GSTR-1 checker may claim in front of a CA
- **Side A.** The subject says 34/34 with 0 false flags. 11 Q-SG-19 proposes a fallback demo: the two smallest demo clients with nothing marked. 41 K7 says the possible edge is "naming the dropped bills and their rupee total".
- **Side B.** 12 C-F1: 10 of 34 on night 1. 12 C-F3: the two smallest demo clients have **zero** GSTR-1 problems planted, so that fallback demo shows nothing. 12 C-F4: 22 "should be accepted" notes are left out of the false-flag count. 12 C-F6 and 42 X8: the reader for the portal error report was written from public guides and has never parsed a real report. 12 C-F14 and 42 X12: CA1's own notes contradict themselves ("does not literally reject" vs "rejects the whole file"). 50 A1, 10 SG-F1 and 40 T12: the portal does give a per-invoice error report.
- **Ruling: B holds on every point.** The checker's defensible claim today is narrow: "10 rule-based problem types named before upload, on generated data. Cancelled buyers are caught only once their status is known." Its post-upload value (reading the portal's error report) rests on a parser that has never seen a real file.
- **Consequence.** Saying "34 of 34" to a CA is a known overstatement (Q-SG-F01). The CA1 mechanism behind the whole GSTR-1 lead is unsettled even inside the one interview note.
- **Options.** Restate the claim. Get one real error zip from any source (Q-SG-F04) before any sit-in. Ask CA1 the single mechanism question (Q-SG-F05, which is the same as Q-TF-F09; merge them).

### X-05. Can either half of the product ever produce a countable "use"?
- **Side A.** 21 Q-MF-19 and 22 mark the verdict question **CLOSED**: payers and monthly users decide the row.
- **Side B.** 12 C-F16 and Q-SG-F07 (blocker): the verdict file reads two ways. 50 A5: local-checker use leaves no trace. 22 Q-MF-F05: with 2B attachable only through the owner's loader, no firm can run the app twice "without being asked". 50 ASM-022: **false** for self-serve.
- **Chair check.** CH-9 confirms both readings are in the file.
- **Ruling.** Q-MF-19 closed only "which counts decide the row". It did **not** close "what counts as use". That second question is an **open blocker**. Under verdict rule 5 it needs a dated note *before* any firm runs anything, or the count will be argued after the fact.
- **Consequence.** As built, row 2 of the verdict cannot be reached by either half. The app half needs the owner's loader. The checker half is invisible. So the verdict is decided by payers alone unless the owner writes a definition first.
- **Options.** (a) A screenshot of the checker's summary bar, sent by the firm, counts. (b) A run counts if the owner loaded the 2B and the firm pressed Run. (c) Neither counts, and the owner accepts that only payment can move the row. Decide in writing, dated, before the first real file.

### X-06. Price: what number may be said out loud
- **Side A.** 41 Q-TF-15 lists the playbook's "₹25-40k a year per firm" as a candidate number to say at free runs. The playbook still says it (12 C-F18). The Terms page names three paid plans (CH-7).
- **Side B.** 11 K-4 and D-1 withdraw ₹25-40k from small-firm talk because it is unsourced. 51 ASM-047: likely-false for Tier-2/3 proprietors without proof of saving. In 51's comparison the price is 1.9-5.7× the sourced anchors [computed there: Tally TSS ₹4,500-13,500, Gen GST from about ₹5,000, Vyapar TaxOne about ₹7,000 from a single third-party source]. 20's persona puts a season tool at ₹5-15k [estimate]. 60 proposes ₹999 per notice [estimate]. The pricing page shows ₹0 (CH-8).
- **Ruling.** The context names the target as Tier-2/3 GST-heavy firms. **₹25-40k must not be said to that segment.** No file sources it for them, and the sourced anchors sit well below it. That rejects 41's candidate. 40's point that price is no objection at ₹62-100 per client per year [computed there] holds only for a 400-client metro firm, the segment where incumbents already claim the features (X-10).
- **Consequence.** The one number the verdict requires by 15 Jan (rule 3) has no sourced basis for the target segment. The public pages contradict each other: ₹0 on the pricing page, three paid plans in the Terms.
- **Options (owner decision, due before 15 Jan).** (a) Say no number. Ask the ladder question (₹5k / 15k / 30k, Q-TF-09 and Q-SG-28) after a real file. (b) A time-boxed founding price ("free till 28 Feb, then ₹X", 51 ASM-065). (c) Per notice (60). Whichever is chosen, the Terms and pricing pages must agree before a firm reads them.

### X-07. "Run it for them": which mode, and whether an NDA must be ready
- **Side A.** 11 Q-SG-15: the default is a sit-in on the CA's laptop. 31 Q-NL-08: do not draft an NDA until 2 CAs ask. 31 Q-NL-10: a second, friendly CA checks the owner's verification. 32 Q-NL-21 proposes the late-filer test on the owner's laptop.
- **Side B.** 12 Q-SG-15: the sit-in's travel cost is not counted, a sit-in still shows client data on screen, and a remote option is missing. 32 Q-NL-08: the real-file step comes before 2 CAs have answered. 32 Q-NL-F06: a second CA seeing the findings is itself a disclosure. 32 Q-NL-21: the owner's laptop means the owner has custody of the data. 51 ASM-037: the ICAI Code bars disclosure "without proper and specific authority" [verified there].
- **Ruling: B holds.** A one-page note (what the owner sees, keeps and deletes) must exist before the first real-file meeting, not after 2 requests. It cannot be written truthfully until X-01 is resolved. The second-CA review (31 Q-NL-10) is withdrawn in favour of the pilot firm's own tick log (32 F06). For a sit-in with the local checker, the page itself is the safeguard, **except** its "share this report with AcctQAI" line (CH-6), which asks the firm to send buyer GSTINs and invoice numbers to the owner.
- **Options.** Remove or reword the share line (Q-TF-F05). Offer four modes, including a screen share where the CA drives (Q-SG-F06). Write down the hours and fare of one in-person sit-in.

### X-08. The "habitual late filer" finding (GST-ITC-006)
- **Side A.** 11 CL-09 marks it "[SAVES] judgement minutes". 31 K1 rewords it ("likely late filer, late in X of Y months"). 51 ASM-031: ok-with-conditions after a 1-2 hour wording change. 60 §3 and §4.1 rate it a "Medium" reason the owner can win notices, and a carry-over piece.
- **Side B.** 32 V1-V6: the rule counts invoices, not periods; "late" is tested by day of month only; it gives no "do not claim in this month's 3B" warning; impact is set to ₹0; QRMP suppliers who file on the 12th or 13th are marked late.
- **Chair check.** CH-4 confirms V1 and V3.
- **Ruling: B holds.** The rewordings in 31 and 51 would print a wrong count in better words. 60's carry-over row for late filers is downgraded to **not reusable as is**. That removes one of the three "Medium" reasons 60 gives for the notices direction.
- **Options.** (a) Count distinct periods and test against the 2B window. (b) Switch GST-ITC-006 off for pilots, so every gap shows as "at risk". This blocks the 2B half of any real run. It does not touch the GSTR-1 checker.

### X-09. The 2B engine on a manufacturer's real books (midfirm vs everyone else)
- **Side A.** The subject, 11 and 60 treat 18/18 with "none without a planted cause" as the engine's accuracy story. 60 makes it the core of the notice annexure.
- **Side B.** 22 R6: unregistered, RCM and import purchases become "vendor may not have filed", because the ledger parser has no GSTIN column and no filter for these. 22 R7: the match key is the invoice number only. 51 A2 and 12 C-F17: one of the 18 is a month-total catch that names no bill.
- **Chair check.** CH-5 confirms R7. R6 was not re-run.
- **Ruling.** "0 false flags" on the demo says nothing about purchase types the demo does not contain. The honest demo claim is "17 of 18 named, on generated data with no RCM, import or unregistered purchases".
- **Consequence.** A manufacturer's first real month could be mostly false "not filed" findings (22 F07). For notices, the plainest cause of "books higher than 2B" (a bill booked twice) is the one not named.
- **Options.** The two spikes 22 F07 and F08 [estimate: about 1 hour each, 22] on a scratch copy, before any real 2B run.

### X-10. Which firm first: the panel's segments pull in opposite directions
- **smallgst (10, 11, 12).** It has no paid tool, so on paper there is no collision with an incumbent. But the price ceiling is lowest: the persona said ₹500-1,000 a month [estimate]. Saved staff cost is about 1× that price (10 K3, 50 A6) [computed from estimates]. Many clients are QRMP, so GSTR-1 is quarterly (SG-F5, C-F8) [verified]. Real data stays local only.
- **midfirm (20, 21, 22).** All its clients file monthly (R9) [verified]. But it needs multi-user access, a review gate and Excel export, and none is built (K1, K2, K4) [measured].
- **techfirm (40, 41, 42).** Price is no objection at ₹62-100 per client [computed]. But Tally, Gen GST and Clear claim the same GSTR-1, 2B and IMS checks (T1-T5, X14-X17) [verified as vendor claims], and the firm's IT review would hit X-01 and X-02.
- **notices (30, 31, 32, 60).** The payment moment is natural. But volume is unknown (60 N13), and it is lumpy, so "monthly" fails.
- **Ruling: the contradiction is structural, and no panel file names it.** Willingness to pay runs opposite to the product's gap. The firms that can pay already own tools that claim these checks. The firms with no tool have the lowest ceiling and the weakest monthly rhythm. This panel cannot resolve it. Three counts asked in the same interviews can: **Q-SG-20** (QRMP share), **Q-TF-19** (does the firm pay for a pre-upload tool, yes or no, with a minimum of 3 firms per segment), and **Q-SG-28 / Q-TF-09** (spend, and the price ladder).

### X-11. Interview time: four roles each added a "must ask" block
- 11's card is 8 questions in about 20 minutes. 31 adds two 6-minute blocks. 60 adds the closed-notice ask and 6 questions. 50 and 51 add Q-018 and Q-020 to every interview. 40 adds Q-TF-16. 32 Q-NL-F10 noticed the overflow, and nobody resolved it.
- **Ruling.** The parts cannot all fit into the 20 + 15 minutes ASM-013 assumed. Section 3 below names the deciding assumptions. The rule that fits: **one question per deciding assumption, in the order given in section 3, and everything else goes to a follow-up message.** The owner writes the drop order (Q-NL-F10) before the next interview.

### X-12. The client-specific 2B screen: build it now, or wait?
- **Side A.** 21 Q-MF-08: build it when a real firm hits the blocker.
- **Side B.** 22 Q-MF-F05: that rule is circular, because no firm can reach the blocker. 50 ASM-022: the screen is "a precondition, not an option". 60 B5 includes it.
- **Ruling.** The screen is a precondition for app "use", but it is **not the binding constraint**. X-01, X-02, X-08 and X-09 each block hosted real data before the attach screen matters. Building the screen first would mean building against the wrong blocker.

---

## 2. Audit vs author conflicts

These are answers, plans or claims that rest on assumptions an auditor (50, 51) or a round-c critic judged likely-false, false or unproven.

| # | Answer or plan step (file, ID) | Rests on | Auditor verdict (file) | Chair ruling |
|---|---|---|---|---|
| AA-01 | Subject plan step 1: 10 interviews | ASM-014 | **likely-false** at current pace (50): 1 in 24 days [computed there]; tracker has 0 real rows (11 A-F6, 12 C-F15) | Holds as a target only if the ask volume changes. Every other count starts here |
| AA-02 | Subject plan step 4: the bundle pitch, "whole month in one place" | ASM-040, ASM-041 | unproven, leaning likely-false (51); CL-28 contradicted for tool-paying firms (42); CA1 does 2B in Tally (42 X13) | The bundle's middle item has no evidence of value for any segment, CA1 included |
| AA-03 | Subject build option: GSTR-9 Table 8 | ASM-017 | **likely-false** this season (50); 21 X4 concedes | Closed for this window. Ask about it in January for FY 2026-27 |
| AA-04 | Subject build option: checker inside the app | ASM-061, ASM-053 | owner-call (51); ASM-053 **likely-false** (51 A8) | Adds nothing for the techfirm (40 CL-07); for smallgst, "one login" is not "one tool" (11 K-5). No evidence for building it |
| AA-05 | Subject build option: 2B screen | ASM-022 | **false** for self-serve (50) | See X-12: a precondition, but not the binding one |
| AA-06 | 11 K-1 and Q-SG-07: "month 2 is the real saving" | ASM-007, ASM-016 | ASM-007 **likely-false** (50); ASM-016 unmeasurable as written (50 A5) | The saving also carries C-F5's false-flag risk. Do not pitch it |
| AA-07 | 11 Q-SG-19: demo fallback on the two smallest clients | ASM-058 | unproven (50); contradicted by 12 C-F3 | Withdrawn. Use 12 Q-SG-F08 |
| AA-08 | 11 Q-SG-15: sit-in as default | ASM-015, ASM-037 | ASM-037 **likely-false** as an unexamined assumption (51) | Stands only with the X-07 safeguards |
| AA-09 | 21 Q-MF-24: data note saying "90 days then deleted" | ASM-044 | **false** (51); deletion not in code (CH-1) | Withdrawn (X-01) |
| AA-10 | 21 Q-MF-32: test on last year's filed month in the hosted app | ASM-042 | unproven, leaning likely-false (51) | Blocked by X-01, X-08, X-09 first |
| AA-11 | 31 K1 and 51 ASM-031: late-filer wording fix | ASM-031 | the auditor said fixable by wording; 32 V1-V3 and CH-4 show a counting error | Wording is not enough (X-08). Here the auditor's conditional "ok" is itself overturned |
| AA-12 | 31 K4 and 41 Q-TF-05: "AI off, nothing leaves Mumbai" | ASM-043 | **false** (51) | Not yet true (X-02) |
| AA-13 | 41 Q-TF-06 option (a): consent line | ASM-044 | **false** (51); 42 X1, X2 | Wording rests on a wrong cascade claim (X-01) |
| AA-14 | 41 Q-TF-15: say ₹25-40k | ASM-047, ASM-065 | ₹25-40k **likely-false** for Tier-2/3 (51) | Rejected (X-06) |
| AA-15 | 31 Q-NL-10: second CA verifies | ASM-051, ASM-037 | ASM-051 **likely-false** for "every finding" (51); disclosure (32 F06) | Replaced by the firm's own tick log plus "owner checks facts, CA judges treatment" (11 D-4) |
| AA-16 | 60 notices: whole direction | ASM-N01 to N07, ASM-031, ASM-033, ASM-050 | N01 has no evidence (60 N13); ASM-033 **likely-false** (51); ASM-031 overturned (AA-11); ASM-050 owner-call | Cheapest test still holds (questions only). Its "Medium" carry-over drops by one reason (X-08). Its build list (14-20 build days [computed there]) exceeds the window at 2 build days a week (60 §4.3) |
| AA-17 | Subject: "scored on four counts" | ASM-064 | **false** (51) | Tracked on four; decided on two (CH-9) |
| AA-18 | Subject: Hindi queries "built and working" | ASM-049, ASM-036 | **likely-false** as help (51); hidden from customers (40 R2) | Remove from the subject. The Terms page still describes them (CH-7) |

Auditor scoreboard [computed from 50 and 51 summary tables]: across 65 assumptions, ok **0**, ok-with-conditions 7, unproven 36, likely-false 14, false 4, owner-call 4 (7 + 36 + 14 + 4 + 4 = 65). So 18 of 65 (27.7%) are likely-false or false [computed: 14 + 4 = 18; 18 / 65 = 0.277], and none is plain "ok".

### 2b. Evidence that contradicts items the owner already decided (flagged, not reopened)

| Decided item | Contradicting evidence | Files |
|---|---|---|
| Never position AcctQAI as replacing CAs | The Terms page addresses "CAs, CFOs, and accountants" and "your own organisation's GL data" (CH-7). Findings name "Finance Manager" as owner (32 V6, 31 Q-NL-09). Vendor drafts go "under the client's name" (22 R11) | 22, 31, 32, CH-7 |
| Never store client files without explicit consent | No consent step at upload (21, 40 R4, 51 A4). No deletion job (CH-1). Query logs kept indefinitely (42 X2, privacy page) | 21, 40, 42, 51, CH-1 |
| Context: "client data never stored or used beyond the analysis" | Same as above, plus the vendor records designed "to outlive" the table (22 R5, 31 R6) | 22, 31 |
| The GSTR-1 checker stays local, no upload | The page uploads nothing (static scans: 10 SG-F13, 40 R1, 51 A5), but it asks the firm to "share this report with AcctQAI" (CH-6) | 42 X10, CH-6 |
| Evidence before building more features | In the week after CA1: checker prototype, 8-client demo, loader and runners, field note; 0 new interviews logged (51 A8; CH-10) | 51 |
| 90-day verdict scored on four counts | The verdict decides on two, and "use" is worded two ways (CH-9) | 12 C-F16, 51 ASM-064 |

---

## 3. The directions side by side

Five candidates came out of the panel. One is a channel, not a direction (D4). Two collapse into one for this window (D1 and D3).

| | D0 Do nothing (stop building and pitching; let 28 Feb land) | D1 Subject: "one client's whole month in one place" | D3 Local GSTR-1 checker only, for firms with no pre-upload tool ("a second check before you file") | D2 Notice evidence first (60) | D5 Mid-firm "one method for the team" (20 §4) |
|---|---|---|---|---|---|
| **Evidence today** | n/a | 1 warm interview (CA1), whose note contradicts itself on the mechanism (X-04). Generated data: 10/34 on night 1; 17/18 named [measured] | Same as D1 for GSTR-1. CA1 uses Tally, so is not clearly "tool-less" (42 X13) | None: field note question A unanswered; no public notice counts (60 N13) | None: a simulated persona only |
| **Time to first real result** | 28 Feb: verdict row 3 (0 pay, under 5 users), since today's counts are 0 and 0 [claim scoreboard] | Checker half: one sit-in once a file arrives (CA1's promised file has not come in 24 days [computed in 11]). Hosted half: not before X-01, X-02, X-08, X-09 are cleared | Days, if any real error zip can be had (Q-SG-F04). One sit-in of about 2 h [estimate, 11] | First closed-notice working 8-15 Jan at the earliest (60 §6) [claim] | Months: multi-user, review gate and Excel export are all unbuilt (20 K1, K2, K4) |
| **Defensibility** | n/a | Low. Tally F6, Gen GST and Clear claim GSTIN, HSN, 2B and IMS checks (40 T1-T5; 42 X14-X17) | Lowest. One forwardable HTML file (12 Q-SG-29); Tally F6 covers status where the login exists (X-03). Only possible edge: a bill-level rupee total before upload, untested against incumbents (Q-TF-01) | Low. Vyapar TaxOne claims annexures (60 N12); Gen GST has a 3B vs 2B section report (31 R3) | Low to medium. Workflow tools are copyable, but the incumbents' depth here was not checked |
| **Reuse of measured work** | none | All of it, but the 2B half carries the X-08 and X-09 defects | The 10 rule-based catches plus learn-from-rejection (with the C-F5 risk) | The 2B engine per month only. It is books vs 2B, while notices need 3B vs 2B (30 N11). The 3B parser gives totals only (31 R2). Late filer not reusable (X-08). 17(5) and the double entry sit on the critical path (60 §4.2) | The practice page and the PDF, both conceded as one-login with no review (21 X1-X3) |
| **Cost to test** | ₹0 | ₹0 cash. About 6 owner hours to clear the owner-only blockers (section 5) plus interviews and sit-ins (travel not costed, 12 Q-SG-15) | ₹0 cash. Interviews plus sit-ins; the lowest of all | ₹0 code if done by hand; 3-5 owner hours per working [estimate, 51 ASM-030]; a 48-hour clock if a notice is live | Interviews only for now; any build is out of the window |

**Assumptions that decide between them** (in the order the interview should ask them, per X-11):
1. **ASM-014 / ASM-050.** If asks do not go out, D1, D2, D3 and D5 all end at D0's result. This decides between "any direction" and "do nothing".
2. **ASM-001 + ASM-003** (does the GSTR-1 mismatch happen often, and is the portal's report ignored?) **+ the merged X-03 count** (credentials held and F6 run). These decide whether D3 has a pain left to sell.
3. **ASM-042 plus the X-01, X-02, X-08, X-09 fixes.** These decide whether D1 differs from D3 at all inside 74 days.
4. **ASM-N01 + ASM-N02** (notices per firm per year, and the data share of a reply). These decide D2.
5. **Q-SG-20, Q-TF-19, Q-SG-28** (X-10). These decide which segment any of the above is sold to, and at what price.
6. **The X-05 "use" definition.** This decides whether D1 and D3 can score on row 2 at all, or only through payment (which is where D2 aims).

**Directions that are really one.**
- **D1 and D3 are one direction for this window.** The hosted half cannot take real data until five code and wording defects are fixed (X-01, X-02, X-08, X-09, plus loader-only 2B). Until then, "the whole month" shown on real data *is* the local checker.
- **D2 and the deferred GSTR-9 Table 8 option are one engine** (30 CL-16, 31 Q-NL-16, 60 §0). Both need 3B input, a year-wide scope, 17(5) and named duplicates, and none of these exists.
- **At the interview stage, D1, D2, D3 and D5 are one script.** 60 §8 admits that the "combined path" is the current plan with 3 questions added. They split only at "what do I show, and what do I charge for".
- **D4, metro firms as a referral channel (40 Q-TF-19, 41 K10), is a distribution question inside any direction**, not a direction of its own.

---

## 4. What nobody examined

Every item has a chair question (Q-CH-nn) that the owner or a cheap test can answer.

**Legal and contract**
- **The Terms page.** It caps liability at 3 months of fees, which is ₹0 while the product is free [computed]. It says "AI generates SQL queries and financial summaries", against the "computed, not generated" pitch (ASM-036). It names three paid plans that the pricing page does not show (CH-7, CH-8). No panel file read it. **Q-CH-01:** "Would a partner accept a tool whose terms cap liability at ₹0 and say AI generates the numbers? Which lines do the Terms and pricing page need to change so they match the product as sold?"
- **The pricing page claims 17(5) coverage** ("Blocked ITC ... flagged") while 17(5) is caught 0 of 2 [measured]. This is a third public overstatement next to X-01 and X-02. **Q-CH-02:** "Which public sentences (pricing, privacy, assistant, connections page, sample report) does the code not back today? List them with file and line before the next CA sees the site."
- **Collecting money.** Only 51 Q-029a asked whether the owner can take a UPI payment and issue an invoice. Nobody asked whether the owner's business is set up to invoice a CA firm (entity, GST registration if required, invoice format). Verdict rule 3 needs this by 15 Jan. **Q-CH-03:** "Can the owner issue a valid invoice to a CA firm today, and does the firm's accountant need anything on it before paying?"
- **Tenant isolation.** The assistant tells customers data is "never accessible to another firm's account" (CH-6). Nobody tested this. A careful firm's IT will ask. **Q-CH-04:** "Test: with two test orgs, can org B reach any connection, finding or PDF of org A by changing an id in a URL or an API call?" (spike, owner).

**Money**
- **The owner's own unit economics were never computed.** At a price of ₹P a year, each ₹10,000 a month of owner income needs 120,000 / P paying firms [computed: 10,000 × 12 = 120,000]. At the persona's ₹12,000 a year (10 Q-SG-28 [estimate]) that is **10 firms per ₹10,000 a month**. At ₹999 per notice (60) it is about 120 workings a year for the same ₹10,000 a month [computed: 120,000 / 999 = 120.1]. The verdict's "3+ pay" tests the thesis, not survival. **Q-CH-05:** "What monthly income must the product reach by when, and how many paying firms does that mean at each price under discussion?"
- **Cash runway** stays an owner-call (51 ASM-052). The AWS bill was never read.

**People and stakeholders**
- **The juniors and article assistants who would actually run the checker on the 10th night** were never the interviewee in any plan. Every question goes to the proprietor or partner, apart from 11's "ask the uploader" and 20's "ask staff separately". **Q-CH-06:** "In each firm, who presses upload on the 10th? Can the owner talk to that person for 5 minutes?"
- **The end client** (the business whose books these are) is the real data owner. No file asked whether a CA firm's engagement letter lets it share client books with a processor, only whether the firm would ask. **Q-CH-07:** "Does your engagement letter allow sharing client books with a software provider? If not, who signs the change?"
- **CA1's undelivered file.** Promised on 22 Nov and not sent in 24 days [computed in 11]. Every file treats this as a delay. Nobody treated it as data. **Q-CH-08:** "What stopped the file from being sent: time, the client's permission, worry about the owner seeing it, or nothing urgent?" Ask in one message; the answer is evidence about ASM-015 and ASM-042.

**Language**
- **There is no Hindi or Gujarati a customer can reach.** The checker has no Devanagari or Gujarati text (11 Q-SG-12 [measured]). The Hindi query feature is hidden (40 R2). The context names Hindi and Gujarati speaking Tier-2/3 firms as the target. No file put these two facts together. **Q-CH-09:** "Does a junior in a Gujarati-speaking office complete one checker run alone on the English screen? Test it at the first sit-in."

**Ethics and honesty**
- **The demo is built to show 34/34.** The README tells the presenter to pre-mark cancelled buyers (11 A-F10). The sample report CA1 saw contains a likely-wrong 17(5) statement (51 A7). The field note printed an unasked hypothesis as a finding (50 D-a). These are in the material shown to the very people whose trust the plan depends on. **Q-CH-10:** "Before the next demo, will the demo script, sample report and field note be re-read against sections 1 and 2 of this file, with every overstatement removed?"
- **This panel as a substitute for asking.** It produced 259 question IDs (section 5) on a day with no asks logged. It is the same pattern ASM-053 warns about. **Q-CH-11:** "How many CA asks go out before this panel's synthesis is read a second time?"

**Time and regulation**
- **GSTN may close the gap itself.** If the Table 12 HSN checks move from warning to blocking, or the portal adds a pre-upload check, the checker's wedge shrinks overnight. Only the advisory index up to Feb 2026 was read (11 A-F8, 12 C-F12). **Q-CH-12:** "Is there a GSTN advisory after Feb 2026 on GSTR-1 validation or Table 12? Read the portal's advisory list once a month."
- **Production state.** The CI deploy is reported failing since Aug 2026 (42 scope warning [claim]). The last commit is 29 Nov (CH-10). Every code fact in this panel may differ from what a CA sees (Q-TF-F11).

**Unverified numbers that survived the panel and are still in use somewhere**

| Number | Where it lives | Status |
|---|---|---|
| ₹25-40k per firm per year | playbook L22, objection sheet | unsourced (11 K-4); still in the playbook (12 C-F18) |
| 400-500 HSN lines, about 100 buyers | subject L31 | [claim], one interview |
| 30-60 min per client for Table 8 | subject L32 | [claim], one interview; firm size unrecorded (22 R12) |
| "~₹1.3L found on one sample month", "works end to end on real files" | COMPLETE-IDEA L20, L124 | contradicted by 0 real files [measured] (register C-9); still in the file |
| "Hosted on AWS Mumbai" | subject L18, privacy page | code default only; production unverified (42 CL-15) |
| ₹7,000 a year Vyapar TaxOne | 51 ASM-047 | single third-party source |
| Gen GST price | 10 SG-F12, 40 T11 | sources conflict |
| DRC-01C limits (20% and ₹25 lakh) | 30 N6, 60 N8 | sources disagree on "and" vs "or" |
| ICAI minimum fee ₹15,000+ (Class C) | 60 N3 | 2020 recommended scale, not current practice |
| 68,125 of 98,967 firms are proprietorships | 51 ASM-029 | [claim] playbook |
| Every staff-cost and minutes figure (₹87/h, 60-90 min per hunt, 10 mismatches a month, 4-8.5 h for Table 8, 10-20 h per notice) | 10, 20, 30, 50, 60 | all [estimate]; 10 K3 "about 1×" and 50 A6 rest on them |

---

## 5. Review load

| Measure | Count |
|---|---|
| Question IDs raised across the panel | **259** [computed: register 65 + smallgst 46 + midfirm 44 + notices 41 + techfirm 39 + audit-2 sub-questions 13 + alternative 11] |
| Of the 170 critic questions (round a plus follow-ups): fully closed | **7** [computed: 3 + 2 + 1 + 1]; partly closed 6; open 157 [computed: 170 − 7 − 6] |
| Blocker IDs | **19** [computed: 8 + 3 + 4 + 4], covering **11 distinct issues** after merging duplicates (retention ×6 IDs, India claim ×2, late filer ×2, use definition ×2, and so on) |
| Assumptions audited | 65: 0 ok, 18 likely-false or false (section 2) |
| Desk facts gathered (web and code, rows in the fact tables) | about **193** [computed by adding the fact-table rows in 01, 10, 11, 12, 20, 21, 22, 30, 31, 32, 40, 41, 42, 50, 51 and 60; the 21 row count is approximate] |
| Local tests actually executed on repo or demo data | **3** [counted]: checker re-run with nothing marked (12 C-F1), answer key grouped by `caughtBy` (51 A1, 51 A2), tokeniser run on a digest (51 A3) |
| Real-world tests executed: CA interview, real client file, production run, runtime network test, incumbent trial, two-client UI upload | **0** |
| New customer evidence produced by the panel | **0** (still one warm interview) |

**Said plainly: questions outnumber field tests 259 to 0.** The panel's real output is a set of corrections the owner can make alone, and a short list of questions only a CA can answer. It is not knowledge of what CA firms want. The owner's own question ("what would CA firms really want if someone simply asked them?") is still unanswered, because nobody has asked them yet.

**Most of the 11 distinct blockers need no CA.** 8 of 11 can be cleared by the owner alone [counted]: retention truth (X-01), the India and masking lines (X-02), the late-filer switch (X-08), the production run (Q-MF-09), the use definition (X-05), the weekly hours (Q-SG-17), one price number (Q-SG-28) and restating 34/34 (Q-SG-F01). Using the panel's own estimates (30 + 30 min retention check and delete spike, 1 h retention table, 1 h wording, 1 h late-filer switch, 45 min production run, 10 min use note, 5 min hours note, 1 h price, 5 min restatement), that is **about 6 hours** [computed: 0.5 + 0.5 + 1 + 1 + 1 + 0.75 + 0.17 + 0.08 + 1 + 0.08 = 6.08 h]. The other 3 need outside input: one real error zip (Q-SG-F04, from any source, scrubbed), the GSTR-1 frequency count (Q-SG-01), and the first real file scored (Q-SG-05).

**Recommendation to the synthesis on load:** carry forward at most one question per deciding assumption in section 3 (6 groups), the 6 owner-only fixes, and the 3 outside inputs. Archive the remaining question IDs as reference, not as a to-do list.
