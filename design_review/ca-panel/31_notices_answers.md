# 31 Notices critic: round b) answers from the author

Role: author of the subject, answering `30_notices_questions.md` in order. Written 2026-12-16. Reads: `00_subject.md`, `01_register.md`, `30_notices_questions.md`, the baseline files, and a read-only look at the code (nothing run, nothing changed).

**SIMULATION WARNING.** The critic is a simulated CA. Every "a notice CA would" below is a hypothesis for a real interview. The only customer evidence is one interview (CA1). Nothing here is a reason to build.

**Tags.** [measured] = measured facts given to the panel. [verified] = checked on the web, URL given. [computed] = arithmetic shown. [estimate] = a labelled guess. [claim] = from the subject or baseline, not verified. [code-read] = seen in the repo source, not run.

**Answer types.** Each question gets exactly one: EVIDENCE, TEST, OWNER DECISION, EXTERNAL INPUT. CONCEDED marks where the critic is right and says what changes. UNSOURCED marks a number I cannot source.

---

## 0. Corrections and additions to the critic's facts

| # | Critic said | What the code or web shows | Tag | Effect |
|---|---|---|---|---|
| R1 | N12: no Excel or CSV export of investigation evidence seen | An investigation export route exists: `apps/web/src/app/api/v1/investigations/report/export/route.ts`. It returns the branded "Health Check" **PDF** only (`Content-Type: application/pdf`, L127-130). No CSV or Excel. | [code-read] | The critic's point stands: no officer-facing spreadsheet. The route exists, so a CSV would be a second format on an existing route, not a new pipeline [estimate]. Still not to be built before evidence. |
| R2 | N11 and 2c item 1: a 3B parser exists, so "3B in the comparison" is closer than "not built" suggests | `packages/doc-parsers/src/gstr-3b/parser.ts` matches column names such as `itc_igst`, `eligible_itc_cgst`, `4 itc sgst` (L22-29). I saw no handling of the Table 4(A)(1) imports, (3) RCM, (4) ISD, (5) all-other split. | [code-read], not exhaustive | The parser gives total ITC by tax head. The split the critic says wins notices (Q-NL-30) is **not** there. "Closer" is overstated. |
| R3 | Section 4: the open gap may be the 2B vs 3B annexure | Gen GST (SAG Infotech, on the context list) has a GSTR-2B vs 3B "section difference" report, viewable monthly, quarterly, half-yearly or yearly, original or original plus amendments. The page does not say party-wise or Excel export. | [verified] https://blog.saginfotech.com/reconcile-gstr-2b-gstr-3b-data-gen-gst-software | The section-level 3B vs 2B gap is not open ground. Any remaining gap is narrower: invoice-level matching against books plus a cause for each rupee. Hypothesis only. |
| R4 | CL-43: the "habitual late filer" advice is a forecast | The rule: a supplier is "habitual_late" if late after the 11th in all, or at least 60%, of observed periods, with at least 2 observations (`filing-behaviour.ts` L84-89, L151-153). The finding title says "expected next period, **not at risk**" and the action says "Do not reject ... in IMS" (`gst-vendor-itc.ts` L123, L130). | [code-read] | Two late months are enough to print "not at risk". CONCEDED in Q-NL-02. |
| R5 | CL-47: unclear whether the bill entered twice is in the 18/18 | 34 + 18 + 2 = 54 = the planted total (register F6). A bill entered twice is neither a GSTR-1 problem nor a 17(5) problem. So unless a problem is counted twice, it sits **inside** the 18, "caught" as a month-level total difference. | [computed] from [measured] | The 18/18 headline counts an unnamed month total as a catch. CONCEDED in Q-NL-04. |
| R6 | ASM-044: 90-day deletion vs evidence needed later | Vendor name, vendor GSTIN, period and rupee amounts are written to `VendorComplianceRecord`, which the schema comment says "must outlive the raw WorkspaceDocument table, which expires after 90 days" (`schema.prisma` L378-394). `Finding.evidenceJson` holds materialised evidence rows (L487; CLAUDE.md principle 6). | [code-read] | Raw tables go at 90 days. Row-level client data in findings stays. This contradicts the subject's "uploaded tables are deleted after 90 days" if read as the full retention story, and it tests the owner rule "never stored without explicit consent". Flagged per the panel rules. See Q-NL-28. |
| R7 | Interest illustration in 2a step 7 | 4,10,000 x 18% = 73,800 per year; 73,800 x 38 / 12 = 2,33,700 | [computed]; the 18% rate under Section 50(3) is the critic's recollection, not verified by me | Arithmetic checks out. The rate and the "utilised" condition stay to verify with a CA. |

---

## 1. Author's position in one paragraph

The critic is right on the main points. Notices are not the front door for this owner now, and the critic says so too. The tool today helps with at most one step of a notice reply (matching), on a one-month window, in a client-facing PDF, against books rather than 3B. Two of its known misses (17(5), a named double entry) are the lines an officer adds to an ITC notice [estimate: persona view]. What changes now costs no build: three notice questions go into the interview guide, the late-filer wording and the report's "not checked" lines are an owner decision, and the data-retention wording must be corrected before any real upload. Nothing gets built for notices unless 2 or more real firms score it above GSTR-1 (verdict rule 4).

---

## 2. Answers, in order

### Q-NL-01. First 5 real client months: share accepted as correct, wrong, "correct but useless"
**TEST.**
- Evidence today: none. 0 real files [measured]. 60 findings with no unexplained cause and 18/18 caught are on generated data only [measured], and the generator and the engine were written by the same person, so agreement is partly built in [estimate].
- Cheapest check: a one-page log per real client month. One row per finding, three columns the CA ticks: correct / wrong / correct but useless, plus one free-text line. Cost: Rs 0; about 15 min of CA time and 10 min of owner time per client month [estimate].
- Pass bar, written down **before** the first run: at least 80% "correct", zero "wrong" on any finding with a rupee figure, and at most 30% "useless" across the first 5 client months [estimate: owner to confirm or change the numbers before seeing any result].
- Blocker: needs real files, which is the plan's bottleneck (ASM-014, ASM-042).

### Q-NL-02. "Keep pending, supplier will file": who carries the blame, and what share of habitual late filers really file within 2 periods?
**TEST.** CONCEDED in part.
- Evidence [code-read], R4: two late periods out of two observed is enough to print "not at risk" and "Do not reject in IMS". The verification step does say "If it still hasn't appeared after two further periods, treat it as a genuine non-filer" (`gst-vendor-itc.ts` L138), but the headline a busy CA reads first is "not at risk".
- CONCEDED: the title states a forecast as a fact. What changes (owner decision whether to make this copy edit before the first real run; it is a wording change, not a feature): title becomes "likely late filer (late in X of Y months); still at risk until it appears in 2B", and the action becomes "decide in IMS after checking next month's 2B; the decision is yours".
- The hit-rate half is the same test as Q-NL-21; see there. Pass bar there.
- The blame half is an interview question; ask it as written in Q-NL-02 inside the IMS block (section 3 below).

### Q-NL-03. How do you catch 17(5) today, and would you send a report that says "blocked credit not checked"?
**EXTERNAL INPUT.** CONCEDED in part.
- Ask: 3 GST filing CAs in the next interviews, word for word: "17(5) wala blocked credit abhi kaise pakadte ho? Agar report mein likha ho 'blocked credit check nahi hua', toh report bhejoge ya nahi?" Log: method (expense-head review, Tally, nothing), minutes per client, yes or no to sending.
- Evidence: 0 of 2 caught [measured]. The README says 2B shows such credit as available and only an expense-head review finds it (README L83-84) [claim]. The code's "ineligible" finding (GST-ITC-004) reads only 2B's own ineligible flag, not expense heads [code-read, `gst-vendor-itc.ts` L147-178].
- CONCEDED: a report that implies "ITC checked" without naming the 17(5) gap is a liability. What changes: every Health Check report and demo states plainly "Not checked: blocked credit under 17(5); bills entered twice are shown as a month total only". Owner decision on wording; no build.

### Q-NL-04. Is the bill entered twice inside the 18/18? Is a month total useful?
**TEST.** CONCEDED in part.
- Owner check, 10 minutes [estimate]: open `demo-firm/data/answer-key.json`, find the planted purchase bill entered twice (README L30), read which module it is assigned to and whether `run-engine.ts` counts it as caught. Pass bar: a one-line written statement in the register.
- What I expect: it is inside the 18 [computed, R5].
- CONCEDED if confirmed: the honest headline is "17 named, 1 shown only as an unexplained month total", not "18 of 18". Use that wording in every demo.
- Then the CA question as written in Q-NL-04 goes into the interview's show step.

### Q-NL-05. The last GST notice you replied to: hours on finding and matching old data vs hours on law and writing
**EXTERNAL INPUT.**
- Ask: every CA in the next 3 interviews, filing CAs included (they get notices for their own clients). Word for word: "Pichhla GST notice jiska reply aapne diya: step by step, kitne ghante purana data dhoondhne aur milaane mein gaye, kitne law aur likhne mein?" Insist on the last one, not "usually".
- Log: notice type, period, hours on data, hours on law and writing, days elapsed, where the data was.
- Read the answer as: notice data work is a real pain only if at least 2 of 3 CAs put data work at half or more of their hours and at 3 hours or more [estimate: threshold to fix before asking].
- The critic's 10-20 hours and the two-thirds split are [estimate] persona guesses. UNSOURCED as real numbers; not used anywhere until answered.

### Q-NL-06. Would this evidence table go into a notice annexure? What is missing?
**EXTERNAL INPUT.**
- Ask: one notice or litigation CA, showing a screenshot of one demo finding's evidence rows (generated data, said so out loud). Words as in Q-NL-06.
- Context the CA should be told: the only export today is the branded PDF (R1). If the answer is "needs a 3B column, month-wise, party-wise, as Excel", log it as a requirement with the CA's name withheld and a count, not as a build item.

### Q-NL-07. Which number would you trust without checking: the 2B finding or a Hindi query answer?
**EXTERNAL INPUT.**
- Ask: the next 3 CAs in the show step, word for word as in Q-NL-07. Log which they trust and the reason in their words.
- Evidence that bears on it [code-read]: in an investigation, `Finding.llmSummary` is the only LLM-written field (CLAUDE.md principle 5). If `GROQ_API_KEY` is unset the engine uses a deterministic summary (`apps/web/src/lib/investigations/llm-fn.ts` L13-15). So a "no AI anywhere in findings" mode is a setting, not a build. The Hindi query feature does use an LLM.
- If 2 of 3 distrust the query answer: owner decision to drop queries from the 15-minute demo (ASM-049).

### Q-NL-08. Before showing client data to an outsider: permission, NDA, engagement-letter clause, nothing?
**EXTERNAL INPUT.**
- Ask: every CA, before offering "run it for them". Words as in Q-NL-08. Log the exact condition they name.
- What it decides: whether the owner needs a one-page NDA and a client-consent line ready before the first real file. Cost to prepare after the answer: about 1-2 hours [estimate]; do not draft it before 2 CAs say they need it.

### Q-NL-09. Who tells the supplier to file: you or the client? Who asks for a ledger confirmation after a notice?
**EXTERNAL INPUT.** CONCEDED in part.
- Ask: next 3 CAs, words as in Q-NL-09.
- Evidence [code-read]: the not-filed finding's action says "Follow up with [vendor] to file their GSTR-1 ... hold further payments until the invoices appear" and names the owner as "Finance Manager" (`gst-vendor-itc.ts` L75, L156). The text is written for a business's finance person, not for a CA's team.
- CONCEDED: the follow-up wording speaks to the wrong reader for a CA tool, and it is a filing request, not a confirmation request. What changes: nothing is rewritten until the answer says who sends it.

### Q-NL-10. Can a friendly practising CA check the owner's verification of the first 2 real months?
**EXTERNAL INPUT.**
- Ask: one practising GST CA who is not the firm whose data it is. Ask: "Do 2 client months ki findings main check karunga; aap meri checking dobara dekh loge? Aapka ghante ka rate kya hai? Main pay karunga." Pay their normal rate; the amount is UNSOURCED until they say it.
- Log: corrections made, hours taken.
- Pass bar: at most 1 correction per client month and at most 1 hour of CA time per month [estimate]. If worse, "run it for them" does not scale and the owner must not verify alone (ASM-051).

### Q-NL-11. Does every panel item carry a real-interview question and a date?
**OWNER DECISION.**
- Option A: a hard rule. No item from this panel enters the plan without a named real-interview question and a date. Consequence: slower, but the plan cannot drift on simulated opinions.
- Option B: panel output is an idea list only, filed separately, and the plan does not change. Consequence: safe, but the question list may not get used.
- Option C: no rule. Consequence: risk that persona views become a roadmap (ASM-056).
- Author's recommendation: A, counted at the Sunday review on 20 Dec. Pass bar: 100% of panel-sourced plan items have a question and a date.

### Q-NL-12. Of the next 5 interviews, how many are with strangers, and do their scores differ?
**TEST.**
- Add one column "warm / cold" to `outreach/pain-log.md`. Cost: Rs 0, 5 minutes [estimate].
- Today: 1 of 1 interview was warm [claim: register ASM-057].
- Pass bar: at least 2 of the next 5 are cold. Compare pain scores warm vs cold only after both groups have 2 or more.

### Q-NL-13. How many notices in the last 12 months, of which types, how many were 2B vs 3B ITC?
**EXTERNAL INPUT.**
- Ask: next 3 CAs, words as in Q-NL-13. Log counts per type and the number of GST clients, so it reads as notices per 100 clients [computed later].
- Bundle with Q-NL-05 (notice block, section 3).

### Q-NL-14. Fee per ASMT-10 or DRC-01A reply; does halving the data work change fee or volume?
**EXTERNAL INPUT.**
- Ask: notice or litigation CAs only (filing CAs may not bill notices separately). Words as in Q-NL-14.
- UNSOURCED: no fee level exists in any baseline file. None is used in this panel until answered.

### Q-NL-15. Where are old books when a notice comes, and how many days to get them?
**EXTERNAL INPUT.**
- Ask: next 3 CAs, words as in Q-NL-15. Log place and days.
- Reading: if most say "days, from the client or the previous CA", the critic's point holds that no tool fixes the slowest step, and any saving is in matching only.

### Q-NL-16. Do you build the GSTR-9 Table 8 difference and a 2B vs 3B notice reconciliation from the same Excel?
**EXTERNAL INPUT.**
- Ask: next 3 CAs, words as in Q-NL-16. Best timing: 1-3 Jan 2027, right after the 31 Dec GSTR-9 date, when Table 8 is fresh and the rush is over [estimate].
- If 2 of 3 say "same sheet": the two build options (Table 8, notice annexure) collapse into one question for the 2027 cycle. Not a build trigger now; GSTR-9 is due in 15 days [computed, register F5].

### Q-NL-17. Do existing notice tools already build the month-wise 2B vs 3B annexure from data?
**EVIDENCE**, partial.
- Gen GST has a 2B vs 3B section-difference report, period-wise (monthly to yearly), original or with amendments [verified] https://blog.saginfotech.com/reconcile-gstr-2b-gstr-3b-data-gen-gst-software. Party-wise view and Excel export: not stated on that page.
- Zoho Books has help pages for Form DRC-01C [verified the pages exist] https://www.zoho.com/in/books/help/gst/form-drc-01c.html. What it computes: not read.
- The critic's N10 tools (NoticeAI, TaxTMI drafter, GST Reply AI, ClearTax notice tool): listings exist [verified by the critic]; whether they build the annexure from data: not checked. Remaining desk test: 2 hours [estimate], one feature page and one demo video each.
- What it changes: the section-level 3B vs 2B gap is already sold by a tool on the context list. The only possibly open part is invoice-level matching to books with a cause per rupee. Treat even that as unproven.

### Q-NL-18. Spike: can one client's 19 months of 2B run through the app, and can evidence leave as CSV or Excel?
**TEST**, deferred.
- What is already known, so the spike would mostly confirm it: the in-app 2B upload creates a separate connection that stops the investigation once two clients share a month (README L86-88) [claim]; the investigation runs on one period (`ctx.period`, `gst-vendor-itc.ts` L298-301) [code-read]; export is PDF only (R1) [code-read].
- Expected result: fails on the window and on CSV. Cost: 2-3 hours on generated data [estimate].
- Recommendation: do not spend those hours until Q-NL-05 and Q-NL-13 show notice data work as a real pain in at least 2 firms. Interviews beat spikes under verdict rule 2.

### Q-NL-19. Which external services does the app call during a 2B investigation, and where?
**EVIDENCE**, not exhaustive. CONCEDED.
- [code-read] `apps/web/src/lib/investigations/llm-fn.ts`: the investigation calls Groq's chat completion endpoint (`api.groq.com`) through `safeLlmCall`, which masks names and amounts first, to write the summary. Without `GROQ_API_KEY` it uses a deterministic summary. The query feature has Groq, Claude and OpenAI providers (`packages/query-engine/src/llm-providers/`).
- Groq: its docs describe a zero-data-retention setting any customer can turn on [verified] https://console.groq.com/docs/your-data ; third-party trackers say retained data sits in US cloud storage and no regional processing is documented for non-enterprise users [verified as their statement, not Groq's] https://www.developersdigest.tech/models/data-retention/groq ; https://standardcompute.com/providers/groq
- Not checked: error tracking, analytics, email, or any other outbound call. The owner must list these.
- CONCEDED (register C-18): "stored in India" is incomplete; masked text goes to a US-based provider. What changes, owner decision: (a) switch the investigation LLM off for pilots, so findings are 100% computed and nothing leaves AWS Mumbai during a 2B run; or (b) keep it, turn on zero data retention, and say in one plain line "masked text, no names or amounts, goes to an AI provider in the US". Option (a) costs nothing and strengthens the "computed, not generated" claim.
- Then ask a notice CA the Hindi question in Q-NL-19.

### Q-NL-20. Last 3 months: genuine bills rejected in IMS by mistake, wrong bills accepted, and the cost of each
**EXTERNAL INPUT.**
- Ask: next 3 CAs, words as in Q-NL-20. Ask for counts, and if they cannot count, log "not counted" (that is a finding too).
- This replaces CA1's unmeasured "sometimes" [claim] with a number or with nothing.

### Q-NL-21. Real 2B history: how often did a "habitual late filer" bill appear within 1, 2, 3 periods?
**TEST.**
- Needs: one consenting firm, one client, at least 6 consecutive months of real 2B plus the purchase register [estimate: minimum for the 2-observation rule plus 3 months to see the outcome]. Run on the owner's laptop with the CA present, so nothing is uploaded to the hosted app. Cost: 2-3 hours owner time plus the firm's consent [estimate].
- Pass bar: at least 90% of invoices flagged "likely late" appear in 2B within 2 periods [estimate bar, owner to fix before running]. Below that, the finding must not say "not at risk" in any form (see Q-NL-02).
- Note the 16(4) cut-off of 30 Nov of the next year (critic N7) [verified by the critic]: a miss near year end loses the credit.

### Q-NL-22. Holding a real past notice: "If your client had this report in 2024, would this notice have come?"
**EXTERNAL INPUT.**
- Ask: any CA who brings a real past notice to the interview. Ask them to bring one ("koi ek purana ITC notice saath laaiye, naam chhupa ke"). Words as in Q-NL-22.
- Log: which part of the notice amount the tool's current checks would have flagged at filing time. This is the only test of the critic's section 3 table, which is all [estimate] today.

### Q-NL-23. Do notice CAs give more introductions than filing CAs?
**TEST.**
- Count intros per conversation in the pain log, split notice CA vs filing CA. Cost: Rs 0. Baseline: CA1's "Referrals named?" is still an open follow-up (meeting L47) [claim], so filing-CA intros so far = 0 [claim].
- Pass bar: notice CAs give at least 2 named intros each across 3 conversations. If met, shift outreach time toward notice CAs as a channel only, not as a product direction.

### Q-NL-24. What do ICAI rules say about a practising CA publicly recommending a commercial software product?
**EXTERNAL INPUT.**
- What I found [verified]: ICAI advisories on social media use of the "CA" designation and the advertisement rules (Clauses 6 and 7, Part I, First Schedule, CA Act 1949), and a revised Code of Ethics with changed advertising rules. Nothing found on endorsing third-party software. https://icai.org/post/use-of-designation-chartered-accountant-or-prefix-ca-by-members ; https://www.icai.org/post/note-use-of-designation-chartered-accountant-or-prefix-ca-by-members ; https://taxguru.in/chartered-accountant/icai-advertising-indian-ca-firms.html
- UNSOURCED: whether a CA may recommend a product on camera, and whether being paid changes that.
- Ask: one CA who makes content: "Kisi software ko video mein recommend karne pe ICAI ka koi rule ya guidance aapko pata hai? Aap khud kya dhyan rakhte ho?"
- Until answered: ask creator CAs for answers and introductions only, never for endorsements, and never offer payment for a mention.

### Q-NL-25. When a CA friend mentions new software: how do you judge it, what first, when do you drop it?
**EXTERNAL INPUT.**
- Ask: every interview, near the end, words as in Q-NL-25. Log the first check they name and the drop trigger.
- The critic's 5-step path in section 5 is a hypothesis; compare it with real answers after 3 interviews.

### Q-NL-26. What would make you tell other CAs not to use this tool?
**EXTERNAL INPUT.**
- Ask: every interview, after the show step, words as in Q-NL-26. Log in their words.
- Known risks already in our control, to fix regardless of the answer: the 18/18 wording (Q-NL-04), "not at risk" (Q-NL-02), the missing "not checked" lines (Q-NL-03), the data-location sentence (Q-NL-19).

### Q-NL-27. Field note: which line felt true, which felt like marketing; one-line answer to question A?
**EXTERNAL INPUT.** CONCEDED in part.
- Ask: every CA who has received the field note, words as in Q-NL-27.
- CONCEDED: the note asks question A about notices, and the plan never follows it up. What changes: Q-NL-05, Q-NL-13 and Q-NL-22 go into the interview guide now (section 3), so A gets asked in person, not only on paper.
- Also noted, owner decision, no action needed now: the note is English-only and labelled "01 of 10" with only one firm done.

### Q-NL-28. If a firm wants findings kept for a notice 2-3 years away: separate explicit consent, or the firm keeps its own export?
**OWNER DECISION.**
- Evidence first, flagged under the panel rules (R6): vendor names, GSTINs and amounts already outlive the 90-day raw tables, in `VendorComplianceRecord` and in findings' evidence rows [code-read]. So "uploaded tables are deleted after 90 days" is true but is not the whole retention story, and the owner rule "never stored without explicit consent" needs a consent step that covers these too.
- Option A: one plain consent line before any upload: "Raw files are deleted after 90 days. Findings, with supplier names, GSTINs and amounts, are kept until you delete them." Consequence: honest today, no build; a careful firm may say no.
- Option B: keep findings only for 90 days too, and the firm keeps its own copy. Consequence: matches the strictest reading of the rule; breaks principle 6 and the multi-month late-filer history; needs a CSV export to be useful for notices.
- Option C: separate opt-in for long retention, default short. Consequence: best fit for notice use; needs a small build.
- Author's recommendation: A before the first real upload (it is wording, not code); revisit B or C only if notice pain is confirmed in 2+ firms. The notice need is about 33 months after the period [computed by the critic: Mar 2024 to Dec 2026].

### Q-NL-29. Have you had a DRC-01C? How did you build the 2B vs 3B workings in 7 days?
**EXTERNAL INPUT.**
- Ask: next 3 CAs, words as in Q-NL-29. Log: yes or no, tool used, hours.
- The 7-day window [verified by the critic, N6] makes DRC-01C the closest link between a filing-time gap and a notice. If several firms have had one, it supports the "notice prevention" reason to pay for the 2B half.

### Q-NL-30. Which 3B total did the officer compare with 2B, and how often is the comparison wrong?
**EXTERNAL INPUT.**
- Ask: notice or litigation CAs only, words as in Q-NL-30. Log the count of wrong comparisons seen.
- Note R2: today's parser does not split Table 4(A). If wrong comparisons are common, that is a requirement for later, not a feature that exists.

---

## 3. What I would actually put into the next 3 interviews

The questions above are too many for one 20-minute conversation. Two short blocks, added to the hours guide, after the hours walk and before any demo (pain-log rule: no features before the show step):

**Notice block, 4 questions, about 6 minutes [estimate]:** Q-NL-13 (how many notices), Q-NL-05 (last notice, hours on data vs law), Q-NL-29 (DRC-01C), Q-NL-16 (same Excel as Table 8?).

**IMS and trust block, 4 questions, about 6 minutes [estimate]:** Q-NL-20 (wrong rejects and accepts), Q-NL-02 (who carries the blame), Q-NL-03 (17(5) today), Q-NL-26 (what would make you warn others).

Everything else goes to notice CAs only, to the owner, or waits for a real file.

---

## 4. Concessions and what changes

| # | Concession | Change | Type | Cost |
|---|---|---|---|---|
| K1 | "Not at risk" states a forecast as fact (R4) | Reword the late-filer title and action; test the hit rate (Q-NL-21) | owner decision on copy | under 1 hour [estimate] |
| K2 | 18/18 counts an unnamed month total as a catch (R5) | Say "17 named, 1 as a month total" once Q-NL-04 confirms | wording | 10 min check |
| K3 | Reports do not say what was not checked | Add "Not checked: 17(5); duplicates as month total only" to report and demo | owner decision on copy | under 1 hour [estimate] |
| K4 | "Stored in India" is incomplete (Q-NL-19) | Switch off the investigation LLM for pilots, or state the US provider plainly | owner decision | Rs 0 |
| K5 | Retention is longer than the subject says (R6) | Consent line before first upload (Q-NL-28 option A) | owner decision | wording only |
| K6 | Field note question A is never followed up | Notice block in the next 3 interviews | plan | about 6 min per interview |
| K7 | Vendor follow-ups speak to a finance manager, not a CA (Q-NL-09) | No rewrite until interviews say who sends them | none yet | Rs 0 |

Not conceded: building anything for notices now. The critic agrees.

**Count check:** 30 answers [computed: TEST 7 (01, 02, 04, 12, 18, 21, 23) + EVIDENCE 2 (17, 19) + OWNER DECISION 2 (11, 28) + EXTERNAL INPUT 19 (03, 05, 06, 07, 08, 09, 10, 13, 14, 15, 16, 20, 22, 24, 25, 26, 27, 29, 30) = 30].
