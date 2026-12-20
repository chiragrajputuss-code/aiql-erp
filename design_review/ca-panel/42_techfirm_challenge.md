# 42 Techfirm: challenge (round c)

Critic role: partner in a tech-forward metro CA firm, 400+ GST clients, already paying for GST SaaS plus Excel macros. I am checking `41_techfirm_answers.md` against `40_techfirm_questions.md`, the register (`01_register.md`), the repo and the web. I assume each answer is wrong until checked. Written 2026-12-16.

**SIMULATED PERSONA.** I am not a real CA. Every "a firm like mine wants / would / pays" below is a hypothesis for a real interview, never evidence. The only customer evidence is one interview (CA1), a Tier-2 style practice.

Tags: [measured] = panel facts, or a repo check I ran today (file and line given; static reading, not a run of production). [verified] = web, URL given. [computed] = arithmetic shown. [estimate] = labelled guess. [claim] = from the subject, baseline or round b, not checked by me.

**Scope warning on every repo check.** The repo is not production. `scripts/deploy-manual.sh` L2-4 says the CI deploy "has failed on every run since Aug 2026" and the measured facts say the production deploy is not verified. So what customers see may be older than the code I read (for example, before the 21 Nov hiding of routes). Q-TF-F11 covers this.

---

## 0. Checks I ran in this round

| # | Check | Result | Tag | Source |
|---|---|---|---|---|
| X1 | Is the 90-day deletion ("automatically deleted", privacy page L71) implemented? | `expiresAt` is **written** at upload (`confirm-upload/route.ts` L120-121, L138, L149) but **no code in `apps/web/src` or `packages/*/src` reads it** to delete anything. The only cron route is `api/v1/cron/pulse`. No `pg_cron` or `DELETE FROM` in the Prisma migrations. A job outside the repo (database or server) is possible and not checked | [measured] grep only | repo |
| X2 | Round b (Q-TF-06) says deleting a connection leaves findings and their evidence rows behind | **Wrong for current runs.** `InvestigationRun.connectionId` has `onDelete: Cascade` (schema L425-426) and `InvestigationFinding.run` has `onDelete: Cascade` (L474), so findings with `evidenceJson` (L487) go with the connection. Rows that **do** stay: legacy runs with a null `connectionId` (schema comment L421-424), `QueryLog` (`onDelete: SetNull`, L525; privacy page L72 keeps query logs "indefinitely") | [measured] static | `packages/db/prisma/schema.prisma` |
| X3 | Does the delete actually remove every client table? | The DELETE handler drops only `connection.uploadedFile.tableName` (`connections/[id]/route.ts` L32-34). `WorkspaceDocument` rows cascade (schema L352) but **their own dynamic Postgres tables** (`tableName`, L362) are not dropped by this handler. `ClosePeriod.connection` has no `onDelete` (L582); Prisma's default for a required relation is to restrict, so a connection with a close period may fail to delete after its table is already dropped. Close is hidden from customers, so this may never trigger | [measured] static; not run | repo |
| X4 | Is there a customer-facing statement that data never leaves India? | **Yes.** The in-app assistant answer `privacy-where-stored`: "Your data never leaves India" (`apps/web/src/lib/assistant/answers.ts` L189). The assistant API route is not in `hidden-routes.ts`. Investigation narration calls Groq (`llm-fn.ts` L11) | [measured] static | repo |
| X5 | Does Groq have an India site? | No India data centre found. A Groq community reply says it has none and pointed India users to Dammam; its first APAC site is Sydney (Nov 2025) | [verified] | https://community.groq.com/t/can-i-get-the-models-to-be-hosted-inside-of-india-regeion/190 ; https://groq.com/newsroom/groq-expands-to-asia-pacific-with-sydney-data-center-to-power-the-next-generation-of-ai-inference |
| X6 | Does the report run with the AI switched off (playbook L142)? | Yes at code level: no `GROQ_API_KEY` returns `undefined` and the engine uses its deterministic summary; any failure returns `null` (`llm-fn.ts` L4-6, L14-15). But it is a **whole-deployment** switch (an environment variable), not a per-firm or per-pilot switch | [measured] static | repo |
| X7 | Are amounts masked by default before the LLM call? | `safeLlmCall` tokenises with `{...DEFAULT_CONFIG}`; `tokeniseAmounts: true` by default (`packages/tokeniser/src/types.ts` L73; `index.ts` L49, L69). `llm-fn.ts` passes no config, so defaults apply | [measured] static | repo |
| X8 | Does the checker already read the portal's error report? | **Yes.** The drop zone says "Add the portal's error report (.zip) to see what it rejected" (`page.html` L76); `errors.js` reads it; a card shows "records the portal rejected / the checker had predicted / the checker missed" (`page.html` L213-219). `errors.js` L4-8: "Guides describe it as the GSTR-1 shape with an error message on each rejected record ... Confirm against a real file before trusting it." | [measured] | `tools/gstr1-check/` |
| X9 | Does the checker learn cancelled buyers from a portal rejection? | Yes: buyer GSTINs rejected by the portal "are now remembered as cancelled, so next month ... caught before upload" (`page.html` L219-220) | [measured] static | repo |
| X10 | Does the checker ask firms to send client files to the owner? | The error-report card says: "Please share this report with AcctQAI so the checker learns that rule" (`page.html` L218). The report holds buyer GSTINs and invoice numbers | [measured] | repo |
| X11 | Portal error report: per record or not? | Secondary guides: "Processed with Error", "Generate error report", 10-20 minutes, zip with JSON; each error code points to the invoice number (`inum`); correct in the offline tool and re-upload | [verified] (secondary, not the portal's own help) | https://taxguru.in/?p=623371 ; https://cleartax.in/s/gstr-1-json-errors-resolutions ; https://help.tallysolutions.com/gstr-processed-with-error/ |
| X12 | CA1's own notes on the error | L14-17: the portal "does not literally reject the JSON", "silently drops", "no list of what was dropped". L25: "The portal rejects the whole file and nobody can tell which lines". **The notes contradict themselves** | [measured] file text | `outreach/meetings/2026-11-22-ca-meeting-1.md` |
| X13 | CA1's 2B tool | "2B reconciliation is done in Tally. Time consuming." (L9) | [measured] file text | same file |
| X14 | Tally GSTIN validation: what login? | Alt+L / GSTR-1 > F6 (Validate Party GSTIN/UIN); log in "with e-Invoice or e-Way Bill credentials". This applies to **GSTIN status**, not only HSN (round b and 40 framed the credential gap as an HSN gap) | [verified] | https://help.tallysolutions.com/tally-prime/gst-master-setup/how-to-validate-gstin-and-hsn-online-in-tallyprime/ |
| X15 | Who must have e-Invoice credentials? | E-invoicing is mandatory above Rs 5 crore aggregate turnover from 1 Aug 2023 (Notification 10/2023-CT) | [verified] | https://gstcouncil.gov.in/node/4365 ; https://www.ey.com/en_in/technical/alerts-hub/2023/05/cbic-lowers-turnover-threshold-for-e-invoicing-to-inr5-crores-with-effect-from-1-august-2023 |
| X16 | Gen GST: is the cancelled-GSTIN list fetched live? | The blog says it brings out the list "from the existing records". It does not say live fetch. 40's "Tally and Gen GST fetch it" overstates Gen GST | [verified] (vendor claim, page updated 24 Aug 2026) | https://blog.saginfotech.com/?p=25865 |
| X17 | Clear GST pre-upload checks | "40+ exclusive pre-upload validations" on "Validate and Upload"; names "GSTIN Validation, and HSN summary checks". No place-of-supply check named; does not say errors are listed invoice by invoice | [verified] (vendor doc) | https://docs.cleartax.in/product-help-and-support/clear-finance-cloud/gst-compliance/gstr-1-filing |
| X18 | DPDP Rules timing | Notified 13/14 Nov 2025 (sources differ by a day); Rules 3, 5-16, 22-23 apply 18 months later, about 13 May 2027. Business Today reports talks to shorten this; no confirmed change found | [verified] | https://pib.gov.in/PressReleasePage.aspx?PRID=2190655 ; https://www.barandbench.com/amp/story/law-firms/view-point/meity-notifies-final-digital-personal-data-protection-rules-2025 ; https://www.businesstoday.in/tech-today/news/story/final-dpdp-rules-2025-notified-global-tech-platforms-to-face-stricter-obligations-higher-penalties-502827-2025-11-19 |
| X19 | HSN master date the page will show | `hsn-master.json` `"updated": "Wed, 18 Nov 2026 13:14:25 GMT"` (portal Last-Modified); file on disk 22 Nov 2026. `dist/gstr1-check.html` (22 Nov 20:11) contains the storage key and the forget button, so the built file matches the source read in round b | [measured] | repo |
| X20 | Is a delete button reachable by a customer? | `/connections` is not hidden; `components/connections/delete-connection-dialog.tsx` exists. The API needs role ADMIN (`route.ts` L23) | [measured] static | repo |
| X21 | Round b arithmetic | 22 Nov to 16 Dec = 8 + 16 = 24 days [computed], correct. Answer-type count 3 + 4 + 6 + 13 = 26 [computed], correct | [computed] | 41 |

**What this does to the room.** Two things move against the owner and one moves for them.
- Against: the product **writes** three data promises that the code does not keep: "never leaves India" (X4), "automatically deleted" after 90 days (X1), and the context line "never stored beyond the analysis" (K3 in round b). My IT head would find X4 in five minutes by asking the assistant and then reading the privacy page. One false written claim ends the vendor review; for my firm this is worse than any missing feature.
- Against: the owner's own checker code (X8) assumes the portal's error report lists rejected records. That supports X11 and weakens CA1's "no list of what was dropped". If the report names the bills, the checker saves a 10-20 minute wait and one re-upload round, not a bill-by-bill hunt.
- For: the checker already turns one portal rejection into a remembered cancelled buyer (X9). Round b's K7 ("statuses are typed by hand") is too harsh after month one. And Tally's GSTIN check needs an e-Invoice or e-Way Bill login (X14), so clients below Rs 5 crore with no e-Way Bill login may get no Tally check at all [estimate until counted].

---

## 1. Challenges to round b's concessions (K1-K10)

| K | Round b said | My check | Status |
|---|---|---|---|
| K1 | Move Hindi queries to "hidden" | Holds (`hidden-routes.ts` hides `/query` and `/connections/*/chat`). Owner has not yet edited the subject | Holds; action pending |
| K2 | "Uploads nothing; remembers statuses on this computer only" | Holds for the page's own behaviour. But the page asks the firm to "share this report with AcctQAI" (X10). "Uploads nothing" stays true; "your client data never reaches us" does not, if the firm follows the page's advice | Holds with a hole (Q-TF-F05) |
| K3 | Context sentence is false as written | Holds, and is worse than conceded: retention is not enforced at all in the repo (X1) | Holds; widened (Q-TF-F01) |
| K4 | Residency answer hides the LLM half | Holds, and is worse: a customer-facing answer says "never leaves India" (X4), not just the playbook | Holds; widened (Q-TF-F02) |
| K5 | "Whole month" is marketing for tool-paying firms | Holds. Also true for CA1, who does 2B in Tally (X13) | Holds; widened (Q-TF-F08) |
| K6 | Never say "nobody else does this" | Holds. Vendor pages re-checked (X14, X16, X17) | Holds |
| K7 | Cancelled-GSTIN check behind Tally F6 and Gen GST | Partly wrong: Gen GST claims "existing records", not live fetch (X16); Tally needs an e-Invoice or e-Way Bill login (X14); the checker learns cancelled buyers from portal rejections (X9) | Partly contradicted (Q-TF-F06, F13) |
| K8 | Reads CSV, not `.xlsx` | Holds (`page.html` L77 accept list) | Holds |
| K9 | 2B item worth Rs 0 to tool-paying firms | Holds; CA1 also uses Tally for 2B (X13) | Holds; widened |
| K10 | Segment question left open | Correct to leave open. Needs a minimum count per segment (Q-TF-19) | Open |

---

## 2. Every question, checked

### Q-TF-01: do Gen GST, Clear and Tally flag the 34 planted problems?
Round b: TEST, 4-6 hours [estimate], score only offline-checkable classes.
**Challenge.** (1) The 34 problems were planted by the owner, to the owner's own idea of the error classes. Scoring incumbents only on those classes measures overlap with AcctQAI, not what incumbents catch that AcctQAI does not. Clear claims "40+" checks (X17). (2) Trial availability is assumed. No check was made that Gen GST or Clear give a free trial that accepts an import. (3) Excluding the cancelled-buyer case removes CA1's pain #2 from the test.
**Status: OPEN, major.** Closes when: the owner records, per tool, (a) hits on the 34, (b) every extra flag the tool raises that the checker does not, and (c) "no trial" where none exists. Follow-ups Q-TF-F10.

### Q-TF-02: which 2B tool, what price, what gap?
**Challenge.** The only real firm already answered half: "2B reconciliation is done in Tally. Time consuming." (X13). So the gap is time, not absence. Round b treated this as a metro-only issue.
**Status: OPEN, major.** Closes when 5+ firms answer it in the tracker, and CA1 says where the Tally 2B time goes (Q-TF-F08).

### Q-TF-03: what does "one tool" mean?
**Challenge.** None to the wording. CA1's own commitment line ("GSTR-1 HSN + cancelled GSTIN validation added to the existing 2B reconciliation", meeting L52-53) can be read as "added to Tally's 2B", which would make Tally the one tool.
**Status: OPEN, major.** Closes when CA1 and 3+ other firms give the list.

### Q-TF-04: what is needed before a ledger goes into a new online tool?
**Challenge.** Asking this while the product's own text is false (X1, X4) invites a "yes" that collapses at the IT review. Fix the text first, then ask.
**Status: OPEN, major.** Closes when 5+ firms answer, split "pilot" vs "all clients", after Q-TF-F01 and F02 are fixed.

### Q-TF-05: list external services; is masked text abroad acceptable?
Round b: EVIDENCE from the privacy page sub-processor list.
**Challenge.** (1) The privacy page is not the only statement: the assistant says "never leaves India" (X4). (2) The privacy page names Groq for "query generation", a feature customers cannot reach, and omits narration. (3) The LLM proxy code has OpenAI and Azure endpoints (40, R3); whether any customer path reaches them is not checked. (4) Round b's "AI off for a pilot" works only for the whole deployment (X6).
**Status: OPEN, blocker** (for any hosted real-file request). Closes when: the assistant answer and privacy page say both halves (Mumbai storage; masked text to a provider outside India); the owner lists every outbound host reachable from customer routes; and a firm has been asked the acceptability question. Follow-ups Q-TF-F02, F07.

### Q-TF-06: consent at upload; can a firm delete one client today?
Round b: OWNER DECISION, option (a) 2 hours [estimate].
**Challenge.** (1) Round b's extra fact is wrong: findings cascade on connection delete (X2). (2) What does stay: query logs (indefinitely), legacy runs, and 2B or other workspace tables not dropped by the handler (X3). (3) The 90-day deletion the consent line would promise is not implemented in the repo (X1). Option (a) as written would add a second false promise.
**Status: OPEN, blocker.** Closes when: a deletion job exists and one production query shows no `upload_` table older than 90 days; the delete action drops workspace tables too; the consent line states what stays (findings, query logs) and for how long. Follow-ups Q-TF-F01, F03, F04.

### Q-TF-07: network test of the checker; storage disclosure
**Challenge.** Round b's test misses the `.zip` error-report path (X8): the test must load a zip too, since that path has its own reader. The page only shows the "remembered" button when memory is non-empty, as round b noted.
**Status: OPEN, minor.** Closes with one 20-minute run [estimate] that includes JSON, CSV, Tally XML and a zip, with a saved empty Network tab screenshot.

### Q-TF-08: do firms use Tally F6 / online HSN validation; do clients have the logins?
**Challenge.** The credential need applies to GSTIN status too (X14). E-invoice is mandatory only above Rs 5 crore (X15). The useful number is: per firm, how many GST clients have neither an e-Invoice nor an e-Way Bill login. That is countable.
**Status: OPEN, major.** Closes when 3+ Tally-using firms give that count. Follow-up Q-TF-F06.

### Q-TF-09: price after a real-file run (Rs 5k / 15k / 30k)
**Challenge.** The anchors are sound (T11 verified). But 0 real files exist [measured]; with 74 days left [computed, register F4] this question may never be asked before the verdict.
**Status: OPEN, major.** Closes when 3+ firms with a real file answer. If none by 31 Jan 2027, the owner should record "price untested" in the verdict, not a guess.

### Q-TF-10: software spend, approver, days to approve
**Status: OPEN, minor.** No challenge to the wording. Closes when 5+ firms answer, including CA1.

### Q-TF-11: remove Hindi queries from subject and pitch
**Challenge.** Round b recommends (a). The demo account and sample report may still show it if production predates 21 Nov (scope warning; Q-TF-F11).
**Status: OPEN, minor** (owner decision). Closes when the owner edits the subject and confirms the live site hides `/query`.

### Q-TF-12: cash for tools; cost of automated GSTIN status
**Challenge.** (1) Round b's option (b), "read a status list exported from Tally F6", assumes Tally can export that list; not checked. (2) Round b missed a Rs 0 option that already exists: the checker learns cancelled buyers from portal rejections (X9). Its weakness: it learns only after one bad upload.
**Status: OPEN, minor.** Closes when the owner writes the cash limit and checks whether Tally's Validate Party GSTIN report can be exported.

### Q-TF-13: run the checker yourself? Would IT open an HTML file?
**Status: OPEN, major** (it gates the only real-file path that needs no vendor review). Closes when 3+ firms answer, at least one through its IT person.

### Q-TF-14: "inside the app" means browser-only?
**Challenge.** None beyond round b. Building waits on the verdict rule.
**Status: OPEN, minor** (owner decision, one sentence).

### Q-TF-15: say the price out loud at the first free run
**Challenge.** (1) There is still no number. (2) The pass bar "first 3 firms" is round b's own [estimate] threshold. (3) Nothing sets a date for choosing the number.
**Status: OPEN, major.** Closes when the owner writes one number before the next interview (owner decision) and logs 3 reactions.

### Q-TF-16: which error did your current tool miss in 3 months?
**Status: OPEN, major.** This is the wedge question for my segment. Closes when 3+ tool-paying firms answer, including "none".

### Q-TF-17: verifiable checker (hash, public source)
**Challenge.** A SHA-256 published on the same website as the file only proves the file was not changed in transit or on WhatsApp. If the site is the attacker, both change. For a metro IT team, public source (b) or a reproducible build is the real proof.
**Status: OPEN, minor.** Closes when (a) is done and one firm's IT says whether it is enough.

### Q-TF-18: ask CA1 which vendor, version, reply, screenshot
**Challenge.** Unanswered for 24 days [computed, X21]. It is the cheapest test in this file. CA1 uses Tally (X13), so the vendor is likely Tally or its partner [estimate].
**Status: OPEN, major.** Closes with CA1's reply.

### Q-TF-19: score tool-paying and tool-less firms apart
**Challenge.** Round b's (a) has no minimum. With 10 interviews, a split of 8 vs 2 decides nothing about the 2.
**Status: OPEN, minor.** Closes when the owner adds the column and the rule "no segment conclusion with fewer than 3 firms in it" [estimate threshold].

### Q-TF-20: does the portal name the dropped bills?
**Challenge.** Stronger evidence than round b used: the owner's own `errors.js` assumes a per-record report (X8), and three secondary guides say error codes point to invoice numbers (X11). CA1's notes contradict themselves (X12). The pitch "predict which bills the portal will drop" may be right, but "nobody can tell which lines" is probably wrong [estimate].
**Status: OPEN, major.** Closes with one real error-report zip from any firm, loaded into the checker. Follow-ups Q-TF-F04, F09.

### Q-TF-21: single-builder risk
**Status: OPEN, minor.** No challenge. Closes when 3+ firms answer.

### Q-TF-22: multi-user; training
**Challenge.** Product half holds: roles exist in the data model, the invite screen is gone. Delete needs ADMIN (X20), so a second MEMBER user cannot delete a client, which is fine.
**Status: OPEN, minor** (training half). Product half CLOSED.

### Q-TF-23: DPDP and vendor paperwork
**Challenge.** Round b told the owner not to quote the date until checked. Checked: about 13 May 2027 for notice, security and breach duties, with talk of shortening (X18). For a firm, business ledgers are mostly not personal data, but proprietors' names, individual buyers and phone numbers are [estimate, not legal advice].
**Status:** date part **CLOSED** (X18). Interview part **OPEN, minor**.

### Q-TF-24: price shape
**Status: OPEN, minor.** No challenge to the wording or the no-contingent-fee limit (playbook L12-15 [measured file text]).

### Q-TF-25: can the checker read Clear or Gen GST exports?
**Challenge.** Round b's "likely portal schema" for Gen GST is [estimate]. The subject still says "Excel" (K8).
**Status: OPEN, major** for my segment (no readable export means no first run). Closes with one export per tool loaded with zero edits.

### Q-TF-26: HSN master freshness and "as of" date
**Check.** The page shows the date; the master's portal date is 18 Nov 2026 (X19).
**Status: CLOSED** for the date display. The refresh rhythm is a minor owner task (Q-TF-F12).

---

## 3. New holes (follow-ups)

**Q-TF-F01 (blocker; ASM-044, CL-15, CL-48).** Is there any job, inside or outside the repo, that deletes uploaded tables at 90 days? Owner: check the server crontab and the database for scheduled jobs, then run one count of `upload_%` tables whose `uploaded_files.expires_at` has passed. If none exists, either build it or change every "automatically deleted" line (privacy page L71, assistant `answers.ts` L201) before the next real-file ask. Who: owner, 30 minutes to check [estimate].

**Q-TF-F02 (blocker; ASM-043, CL-15).** Rewrite the assistant's "Your data never leaves India" (`answers.ts` L189) and the privacy page's Groq line to the two-half truth, and add narration as a Groq use. Then ask firms the round b sentence. Who: owner (wording), stakeholder interview (acceptability).

**Q-TF-F03 (major; ASM-044).** Spike: on the demo account, upload a GL and a 2B as a client would, run one investigation, delete the connection, then list `upload_%` tables and `query_logs` rows for that connection. Does anything remain? Who: spike, 30 minutes [estimate].

**Q-TF-F04 (major; ASM-044).** Owner writes a retention table: raw GL table, 2B or other workspace tables, findings with evidence rows, query logs, vendor compliance records, account deletion. For each: how long, and how a firm deletes it. This replaces the single "90 days" line. Who: owner.

**Q-TF-F05 (major for my segment; ASM-045, ASM-059, CL-04).** The checker says "Please share this report with AcctQAI" (X10). Owner decides: remove it, or change it to "with your client's permission, remove names first". Ask one firm: "Agar tool kahe 'ye report humein bhejo', aapka IT kya bolega?" Who: owner + stakeholder interview.

**Q-TF-F06 (major; ASM-046, ASM-007).** "Aapke GST clients mein kitno ke paas na e-invoice login hai, na e-way bill login? Unke buyers ka GSTIN status kaise check karte ho?" A count per firm. If that share is large, the checker's GSTIN memory (X9) has a real gap to fill that Tally cannot. Who: stakeholder interview.

**Q-TF-F07 (minor; ASM-043).** Owner decides whether a pilot firm can have narration off for its org only, or whether "AI off" means a separate deployment. Until then, do not offer "AI off for your pilot". Who: owner.

**Q-TF-F08 (major; ASM-040, CL-28, CL-34).** Ask CA1: "2B reconciliation Tally mein karte ho, time lagta hai. Kahan time jaata hai: matching, ya supplier ko follow-up, ya IMS mein accept/reject?" If the time is in IMS actions or follow-ups, the 2B item survives as "IMS guidance", not as matching. Who: stakeholder interview (CA1).

**Q-TF-F09 (major; ASM-002, ASM-003).** CA1's notes say both "does not literally reject" (L14) and "rejects the whole file" (L25). Ask CA1 for one real case: was the status "Processed with Error", or did totals just not match after a successful upload? These are two different products. Who: stakeholder interview (CA1).

**Q-TF-F10 (major; ASM-039).** Before the Q-TF-01 half day: check, in 10 minutes, whether Gen GST and Clear offer a free trial or demo that accepts an import. Record "no trial" instead of spending hours. Who: web check by owner.

**Q-TF-F11 (major; ASM-023).** What commit is production running? The deploy script says CI has failed since Aug 2026. If production predates 21 Nov, customers may still see hidden routes and the team-invite screen, and every repo check in this file may not describe the live site. Who: owner, 10 minutes [estimate].

**Q-TF-F12 (minor).** Owner writes the HSN refresh rule (for example, re-run `update-hsn.py` before each 11th and republish with a new hash). Who: owner.

**Q-TF-F13 (minor; ASM-039).** Ask one Gen GST user: "Cancelled GSTIN list Gen GST mein kahan se aati hai, aur kitni purani hoti hai?" Who: stakeholder interview.

---

## 4. Question table

| ID | Status | Severity | Who can answer | Needed to close |
|---|---|---|---|---|
| Q-TF-01 | OPEN | major | spike (owner) + interview | Per-tool hits on 34, extra flags each tool raises, "no trial" noted |
| Q-TF-02 | OPEN | major | interview | 5+ firms' 2B tool / price / gap; CA1's Tally time split |
| Q-TF-03 | OPEN | major | interview (CA1 first) | Task list from CA1 + 3 firms |
| Q-TF-04 | OPEN | major | interview | 5+ answers split pilot / all clients, asked after F01 and F02 |
| Q-TF-05 | OPEN | blocker | owner + interview | Two-half wording live; outbound host list; acceptability asked |
| Q-TF-06 | OPEN | blocker | owner + spike | Deletion job proven; workspace tables dropped; honest consent line |
| Q-TF-07 | OPEN | minor | spike (owner) | Network test incl. zip path; screenshot |
| Q-TF-08 | OPEN | major | interview | 3+ Tally firms' F6 use and no-login client count |
| Q-TF-09 | OPEN | major | interview | 3+ firms with a real file answer |
| Q-TF-10 | OPEN | minor | interview | 5+ firms incl. CA1 |
| Q-TF-11 | OPEN | minor | owner | Subject edited; live site hides `/query` |
| Q-TF-12 | OPEN | minor | owner + web check | Cash limit written; Tally export of status checked |
| Q-TF-13 | OPEN | major | interview (incl. IT person) | 3+ answers |
| Q-TF-14 | OPEN | minor | owner | One-sentence decision |
| Q-TF-15 | OPEN | major | owner + interview | One price number; 3 logged reactions |
| Q-TF-16 | OPEN | major | interview | 3+ tool-paying firms answer |
| Q-TF-17 | OPEN | minor | owner + interview | Hash published; one IT verdict |
| Q-TF-18 | OPEN | major | CA1 | Vendor, version, reply, screenshot |
| Q-TF-19 | OPEN | minor | owner | Column + minimum-3-per-segment rule |
| Q-TF-20 | OPEN | major | any firm | One real error-report zip loaded |
| Q-TF-21 | OPEN | minor | interview | 3+ answers |
| Q-TF-22 | OPEN (training) / CLOSED (product) | minor | interview | Training time from 3+ firms |
| Q-TF-23 | CLOSED (date) / OPEN (interview) | minor | interview | 3+ firms' vendor paperwork needs |
| Q-TF-24 | OPEN | minor | interview | 3+ firms after a real file |
| Q-TF-25 | OPEN | major | spike | One Clear and one Gen GST export loaded unedited |
| Q-TF-26 | CLOSED | - | - | Date shown (X19) |
| Q-TF-F01 | OPEN | blocker | owner | Deletion job found or built, or text changed |
| Q-TF-F02 | OPEN | blocker | owner + interview | Assistant and privacy text corrected |
| Q-TF-F03 | OPEN | major | spike | Post-delete table and log count |
| Q-TF-F04 | OPEN | major | owner | Retention table written |
| Q-TF-F05 | OPEN | major | owner + interview | "Share with AcctQAI" line decided |
| Q-TF-F06 | OPEN | major | interview | No-login client count per firm |
| Q-TF-F07 | OPEN | minor | owner | Per-org AI-off decision |
| Q-TF-F08 | OPEN | major | CA1 | Where Tally 2B time goes |
| Q-TF-F09 | OPEN | major | CA1 | Error status vs silent mismatch |
| Q-TF-F10 | OPEN | major | web check | Trial availability per tool |
| Q-TF-F11 | OPEN | major | owner | Production commit |
| Q-TF-F12 | OPEN | minor | owner | HSN refresh rule |
| Q-TF-F13 | OPEN | minor | interview | Gen GST list source |

Counts [computed]: 39 rows (26 + 13). Blockers: Q-TF-05, 06, F01, F02 = 4. Closed in full: Q-TF-26 = 1; closed in part: Q-TF-22, 23 = 2.

---

## 5. Verdict per claim in my area

| Claim | Verdict | Why |
|---|---|---|
| CL-04 Checker is local, uploads nothing | **holds** (static only) | No network calls in source (40 R1); localStorage disclosed with a forget button; runtime test not done (Q-TF-07); the page's "share with AcctQAI" line is a separate trust hole (F05) |
| CL-07 Checker not inside the app | **holds** | README and subject agree |
| CL-14 Plain-English and Hindi queries "built and working" | **contradicted** | Hidden from customers since 21 Nov (`hidden-routes.ts`) |
| CL-15 AWS Mumbai; masked before LLM; deleted after 90 days | **contradicted** (in part) | Mumbai: code default and privacy page, production unverified. Masking: amounts masked by default (X7). Deletion: no job in repo (X1). "Never leaves India" in the assistant is false (X4, X5) |
| CL-22 Vendors asked, none could fix | **unsourced** | Hearsay; vendor pages claim the checks (X14, X16, X17); Q-TF-18 unanswered 24 days |
| CL-23 "Everything in one tool" objection | **holds** as a quote; meaning **unsourced** | One interview; "everything" undefined |
| CL-28 "One client's whole month in one place" | **contradicted** for tool-paying firms; **owner decision** for tool-less firms | Checks 3 steps, acts on none; CA1 already does 2B in Tally (X13) |
| CL-29 Checker inside the app | **owner decision** | Only browser-only processing fits the no-upload rule |
| CL-34 Bundle answers the one-tool objection | **unsourced** | No firm asked; owner's own playbook rule 2 and CA1's Tally 2B cut against it |
| CL-36 Firms will put real data in the hosted app | **unsourced**, and blocked today | Product's written data promises are false (X1, X4); no certificate, no data letter |
| CL-41 Existing tools do not catch these GSTR-1 errors | **contradicted** (on paper) | Tally, Gen GST, Clear claim GSTIN and HSN checks (X14, X16, X17). Possible real gaps: clients with no e-Invoice or e-Way Bill login (X14, X15); no named place-of-supply check at Clear (X17); bill-level rupee total of what drops. All unproven |
| CL-48 Never stored beyond the analysis without consent | **contradicted** | 90-day tables, indefinite query logs, findings kept until delete, no consent wording at upload (40 R4), deletion not enforced (X1) |

**Bottom line for my segment (simulated).** Before anything is shown to a firm with an IT person, fix the four blockers. They are wording and one job, not features: two false data sentences (F02, F01) and the consent line (Q-TF-06). After that, the only open test that decides whether my kind of firm is a buyer or a referral channel is cheap: one real portal error report (Q-TF-20) and CA1's vendor answer (Q-TF-18).
