# 41 Techfirm: answers (round b)

Author of the subject, answering `40_techfirm_questions.md` (critic: partner in a tech-forward metro CA firm, 400+ GST clients, already paying for GST SaaS). Written 2026-12-16.

**SIMULATED PERSONA.** The critic is not a real CA. Everything the critic says a metro firm "wants", "would pay" or "would reject" is a hypothesis for a real interview. It is not evidence. The only customer evidence is one interview (CA1), a Tier-2 style GST practice, not a firm of this kind.

Tags: [measured] = panel facts or a repo check run today (file and line given). [verified] = web, URL given. [computed] = arithmetic shown. [estimate] = labelled guess. [claim] = from the subject or baseline, not checked. UNSOURCED = no source; the number is dropped or replaced.

Each question gets exactly one answer type: **EVIDENCE**, **TEST**, **OWNER DECISION** or **EXTERNAL INPUT**. Where the critic is right I write **CONCEDED** and what changes.

---

## 0. New repo facts found while answering

| # | Fact | Tag | Source |
|---|---|---|---|
| A1 | The privacy page lists sub-processors: AWS (database hosting, Mumbai region), Groq Inc. ("LLM inference for query generation, PII-masked only"), Anthropic PBC (LLM fallback), Razorpay (payments) | [measured] | `apps/web/src/app/privacy/page.tsx` L93-98 |
| A2 | The privacy page says GL tables are kept 90 days, and that a firm "can also delete a connection at any time from Settings → Connections, which immediately drops the GL table". A `DELETE` handler exists for one connection | [measured] | privacy page L71; `apps/web/src/app/api/internal/connections/[id]/route.ts` L20 |
| A3 | The privacy page names Groq only for "query generation". Investigation narration also calls Groq (critic's R3, `llm-fn.ts` L11). So the page does not describe one current use | [measured] | A1 + critic R3 |
| A4 | Groq's reported data-centre footprint: US, Canada, Europe (Helsinki, UK), Saudi Arabia (Dammam), Australia (Sydney). No India site is reported. Choosing a region is reported as an Enterprise-plan feature (community forum, not official docs) | [verified] (vendor news + forum) | https://groq.com/news/groq-launches-european-data-center-footprint-in-helsinki-finland ; https://groq.com/newsroom/groq-expands-to-asia-pacific-with-sydney-data-center-to-power-the-next-generation-of-ai-inference ; https://community.groq.com/t/what-geographic-regions-does-groqcloud-serve/833 ; https://groq.com/blog/groq-solidifies-status-as-emerging-hyperscaler-with-new-global-deployment |
| A5 | The checker remembers buyer GSTIN statuses under the key `acctqai.gstr1check.gstinStatus.v1`, "on this computer only". Cancelled stays cancelled; active is re-checked after 30 days. A visible button "Forget remembered statuses (n)" clears them after a confirm | [measured] | `tools/gstr1-check/page.html` L136-143, L279, L305-307 |
| A6 | The checker shows the HSN master's date on screen: "Built in: N official HSN/SAC codes, GST portal list of <date>". The refresh script pulls `HSN_SAC.xlsx` from tutorial.gst.gov.in and stores its Last-Modified header. The master file on disk is dated 22 Nov 2026 | [measured] | page.html L127-131; `tools/gstr1-check/update-hsn.py` L1-20; file mtime of `tools/gstr1-check/data/hsn-master.json` |
| A7 | The checker reads JSON (Tally or offline tool), CSV (offline-tool sheets or a sales register with one row per item line) and Tally XML (beta). It does **not** accept `.xlsx`: the file picker allows `.json, .csv, .xml, .txt, .zip` only | [measured] | `tools/gstr1-check/formats.js` L1-10; page.html L77 |
| A8 | The data model supports several users per firm (`User.role`, `User.orgId`). The team-invite screen was removed from the customer UI on 21 Nov 2026 | [measured] | `packages/db/prisma/schema.prisma` L225-235; commit 2ac7c65 (`team-table.tsx` -24 lines) |
| A9 | CA1's meeting notes already list two open follow-ups the critic asks for: "Which Tally version? Does Tally's own GSTIN validation get used?" and "which tools, and where exactly did they fall short?" | [measured] | `outreach/meetings/2026-11-22-ca-meeting-1.md`, "Open follow-ups" and "Commitment" |
| A10 | The owner's own playbook already says: "Your GST checks are FREE elsewhere. Never lead with them" (Optotax, SPEQTA free; HelloBooks Rs 4,999/yr [claim]; Tally reconciliation inside the renewal) | [measured] (file text); prices [claim] | `outreach/ca-outreach-playbook.md` L17-18 |

## 1. Concessions and what changes in the subject

| # | Critic's point | Verdict | Change |
|---|---|---|---|
| K1 | "Plain-English and Hindi queries" is listed as built and working, but customers cannot reach it (R2) | **CONCEDED** | Move it out of "Built and working today" into "Hidden from customers". Drop it from every pitch and demo |
| K2 | "Uploads nothing" is fine; "stores nothing" would be false (R1) | **CONCEDED** in part | Say: "Uploads nothing. Remembers buyer GSTIN statuses on this computer only; one button forgets them" (A5). The forget button already exists |
| K3 | "Client data is never stored beyond the analysis" contradicts 90-day retention, and no consent wording was found in the upload flow (R4) | **CONCEDED** | The context sentence is false as written. Either the product asks consent at upload, or retention changes. See Q-TF-06 |
| K4 | The residency answer "stored in India" hides that masked text goes to an LLM provider outside India | **CONCEDED** | Storage is AWS Mumbai (A1); masked text goes to Groq, with no reported India site (A4). Every data answer must say both halves. The privacy page must also name investigation narration as a Groq use (A3) |
| K5 | "One client's whole month in one place" sounds like marketing to a firm that files with another tool | **CONCEDED for this segment** | For firms that already pay for a filing tool, the pitch is "a second check before you file". "Whole month" stays a hypothesis for tool-less Tier-2 firms only |
| K6 | CL-41 ("existing tools do not catch this") is contradicted on paper by Tally, Gen GST and Clear (T1, T3, T4) | **CONCEDED** | Never say "nobody else does this" until Q-TF-01 and Q-TF-18 are answered. CA1's "vendors could not fix it" is hearsay from one firm |
| K7 | The cancelled-buyer-GSTIN check is behind Tally F6 and Gen GST, because statuses are typed by hand (README L69-71) | **CONCEDED** | Say so in demos. The checker's possible edge is naming the dropped bills and their rupee total, not fetching status |
| K8 | The subject says the checker reads "Excel" | **CONCEDED** (found here, A7) | It reads CSV saved from Excel or the offline tool, not `.xlsx`. Correct the subject |
| K9 | The middle item of the bundle (2B vs books) is worth Rs 0 to a firm with Clear or Tally | **CONCEDED** for tool-paying firms; the owner's playbook already said so (A10) | The subject drifted from the owner's own rule (register C-7). Lead with the GSTR-1 dropped-bill case or a dated deadline, not 2B |
| K10 | The metro tool-paying firm may be the wrong first customer | **Not conceded yet, not rejected.** One interview cannot settle it either way | Score the two segments separately (Q-TF-19) and decide on numbers, not on this panel |

---

## 2. Answers, in order

### Q-TF-01 (ASM-039, CL-41, CL-22): do Gen GST, Clear and Tally F6 already flag the 34 planted GSTR-1 problems?
**TEST.**
- **What:** load the 8-client demo GSTR-1 files into the Gen GST trial or demo and the Clear GST trial (if either gives a trial without a paid licence), and into Tally F6 if the owner has a Tally licence. Count, per tool, how many of the 34 planted problems [measured] it flags before upload, and which of them it names at bill level with a rupee total.
- **Catch the owner must handle first:** the demo GSTINs are generated. Any tool that checks GSTIN status live against the portal (Tally F6, Gen GST, Clear) will mark every generated buyer as invalid or not found. So score only the checks that do not need the live portal: wrong or short HSN, CGST+SGST on an inter-state sale, rate vs tax amount, mistyped GSTIN checksum. Score the cancelled-buyer case separately, by hand, from each vendor's documented behaviour (T1, T3, T4), and mark it "not tested".
- **Cost:** about 4-6 hours of the owner's time [estimate], Rs 0 if trials are free; if a trial needs a paid licence, skip that tool and write "no trial".
- **Pass bar for keeping the GSTR-1 checker in the pitch to tool-paying firms:** at least one class of planted problem that every tested tool misses, or a bill-level list with the rupee total that no tested tool gives. **Kill bar:** if each tested tool flags all the offline-checkable classes, stop pitching the checker to firms that already pay for one of those tools. It stays a pitch for tool-less firms only.
- The interview half ("Aapka GST software upload se pehle cancelled buyer GSTIN aur galat HSN pakadta hai? Last time kya dikhaya tha?") goes into every interview as written.

### Q-TF-02 (ASM-040, CL-34, CL-28): which tool do you use for 2B reconciliation, what do you pay, what gap do you fill in Excel?
**EXTERNAL INPUT.**
- **Ask whom:** every firm in the next 10 interviews, logged in a tracker column "2B tool / price / gap".
- **Exact words:** "2B reconciliation abhi kis tool se karte ho? Saal ka kitna dete ho? Uske baad bhi Excel mein kya karna padta hai? Last mahine ka example dikha sakte ho?"
- **What I already concede (K9):** the owner's playbook says 2B checks are free elsewhere (A10). If most firms answer "Tally or Clear, no gap", 2B leaves the pitch for those firms. The late-filer "do not reject in IMS" advice is the only 2B piece I would keep as a question, because it is advice, not matching.

### Q-TF-03 (ASM-041, CL-23, CL-28): what does "everything in one tool" mean, and which tasks would you move out of your filing software?
**EXTERNAL INPUT.**
- **Ask whom:** CA1 first (the person who raised it, meeting notes 23 Nov), then every firm in the next 10.
- **Exact words:** "'Ek tool mein sab' bolte ho toh kaunse kaam? Filing, IMS, 3B, ITR, billing, client follow-up: list bataiye. Inme se kaunsa kaam aap apne filing software se bahar le jaane ko taiyaar ho?"
- **CONCEDED in advance:** AcctQAI never files (owner decision). If the list includes filing, AcctQAI cannot be that one tool, and the answer to the objection becomes "it works on top of what you already file with". That changes the pitch, not the product.

### Q-TF-04 (ASM-042, CL-36): what do you need before a client's purchase ledger goes into a new online tool? Less for a one-client pilot?
**EXTERNAL INPUT.**
- **Ask whom:** every firm, after the demo and before any real-file request.
- **Exact words:** "Client ka purchase ledger kisi naye online tool mein daalne se pehle aapko kya chahiye: NDA, data processing letter, SOC 2 ya ISO, client ki permission, ya kuch nahi? Sirf ek client ke pilot ke liye kam chalega?"
- **Log:** the items named, split into "pilot" and "all clients".
- **What the owner should not do:** claim a certificate. AcctQAI holds no SOC 2 or ISO 27001 [measured: none in the repo or subject]. Clear says it holds both (T7). If firms name a certificate as a must for the pilot, the hosted app is out for that firm until much later, and only the local checker can be tested there.

### Q-TF-05 (ASM-043, CL-15): list every external service called during an investigation and where it processes data; is masked text going abroad acceptable?
**EVIDENCE** (for the list). Acceptability goes into the Q-TF-04 interview as a second sentence.
- Sub-processors on the privacy page: AWS (Mumbai), Groq, Anthropic, Razorpay [measured, A1]. Investigation narration calls Groq [measured, critic R3]. The page describes Groq only as "query generation" [measured, A3].
- Groq's reported footprint has no India site: US, Canada, Europe, Saudi Arabia, Australia [verified, A4 URLs]. So masked narration text is processed outside India, location not chosen by the owner [verified that no India site is reported; exact site per request UNSOURCED].
- **CONCEDED (K4).** Changes: (1) the privacy page adds "investigation summaries" to the Groq line; (2) every data answer to a CA says "stored in Mumbai; masked text, with no names or amounts, goes to an AI provider outside India to write the summary".
- **A cheaper fix the owner can choose:** the playbook claims "the report runs even with the AI switched off" (playbook L142) [claim]. If true, a pilot can run with narration off and nothing leaves India except payment data. That claim needs a 30-minute check on the demo account [estimate] before anyone repeats it.
- Interview sentence: "Naam aur amount hata kar summary ka text ek AI company ko jaata hai, jo India ke bahar hai. Chalega, ya pilot mein ye band rakhein?"

### Q-TF-06 (ASM-044, CL-48, CL-15): does the upload screen ask, in plain words, for consent to keep data 90 days, and can a firm delete one client's data today?
**OWNER DECISION.**
- **What exists** [measured, A2]: the privacy page states 90-day retention and a delete-now path (Settings → Connections), and a per-connection DELETE handler exists. What is missing [measured by grep only, R4]: consent wording on the upload screen. A UI walkthrough has not been done; the owner should do one (15 minutes [estimate]) before choosing.
- **One more fact the critic did not raise:** by design, findings keep their evidence rows after the raw table is deleted (CLAUDE.md principle 6, "Evidence is materialized"). So deleting a connection does not delete every client row. The rows inside findings stay. A promise of "deleted" must cover them too.
- **Options:**
  - (a) Keep 90 days; add one plain line and a checkbox before upload: "We keep this client's ledger for 90 days so you can re-run checks. Findings and their evidence rows stay until you delete them. Delete any time." Cost: about 2 hours [estimate]. Consequence: honest, matches the privacy page; some firms will still refuse.
  - (b) For pilots, delete the raw table right after the run and keep only findings. Consequence: re-running needs a fresh upload; simpler promise.
  - (c) Change nothing. Consequence: the owner's own rule ("never store client files without explicit consent") is broken by the product today. Not acceptable under the owner's decision.
- **CONCEDED (K3).** Recommended: (a), plus a "delete this client's data and findings" action, before the first real-file run in the hosted app.

### Q-TF-07 (ASM-045, CL-04): run the checker offline and with the network tab open; does the page say it keeps GSTIN statuses and how to clear them?
**TEST** (network half). The storage half is now EVIDENCE: the page keeps statuses in localStorage and has a "Forget remembered statuses" button [measured, A5].
- **Steps:** (1) open `dist/gstr1-check.html` in Chrome with Wi-Fi off; load a demo JSON, a CSV and a Tally XML; click every button except "Search Taxpayer". (2) Wi-Fi on, DevTools Network tab open, "Preserve log" on; repeat. (3) Click "Search Taxpayer" once and confirm it only opens a new tab to services.gst.gov.in.
- **Cost:** 15-20 minutes [estimate], Rs 0.
- **Pass bar:** zero network requests in step 2 other than the page itself and data: or blob: URLs; the only outside request in step 3 is the user-clicked portal tab. Save a screenshot of the empty Network tab; it becomes the proof shown to a firm's IT person.
- **Gap left:** the page does not state on its main screen that statuses are remembered unless memory is non-empty (the button only shows then, A5). One line of text fixes that; the owner decides whether it is worth it now.

### Q-TF-08 (ASM-046, CL-41): do firms use Tally's F6 GSTIN validation and online HSN validation? Do they have e-Invoice or e-Way Bill logins? Where does it fail?
**EXTERNAL INPUT.**
- **Ask whom:** every Tally-using firm; CA1 first, because this exact question is an open follow-up in the meeting notes (A9).
- **Exact words:** "Tally mein GSTR-1 ke andar F6 se party GSTIN validate karte ho? HSN validate karne ke liye e-invoice ya e-way bill login hai? Kitne clients ke paas ye login nahi hai? Kahan fail hota hai?"
- **Why it matters:** if most clients have those logins and the team uses F6, the checker's GSTR-1 value shrinks to the cases Tally does not cover. The critic's guess that clients without e-Invoice or e-Way Bill logins get no HSN check is [estimate] until a firm confirms it.

### Q-TF-09 (ASM-047): after a real-file run, which annual price for the whole firm is fine and which is "no": Rs 5,000, 15,000 or 30,000?
**EXTERNAL INPUT.**
- **Ask whom:** only firms that have had a real file run (not demo-only firms).
- **Exact words:** "Ye check har mahine, poori firm ke liye: saal ka 5 hazaar, 15 hazaar, ya 30 hazaar. Kaunsa theek lagta hai, kaunsa bilkul nahi? Kyun?" Log the words, not a summary.
- **Why these three:** Rs 5,000 is about the Gen GST desktop price [verified, T11]; Rs 13,500 is Tally Gold TSS [verified, T11], so 15,000 sits next to it; Rs 30,000 sits inside the playbook's Rs 25-40k [claim]. **CONCEDED:** the subject names no price, and the two baselines disagree (register C-4, C-5). Q-TF-15 forces a single number before 15 Jan.

### Q-TF-10 (ASM-048): annual software spend today, last new tool bought, who approved it, how long it took
**EXTERNAL INPUT.**
- **Ask whom:** every firm, and CA1 (unasked so far, subject L37).
- **Exact words:** "Abhi software pe saal ka kitna jaata hai: Tally, GST tool, ITR tool, Excel add-ins? Pichhle saal koi naya tool liya? Kisne approve kiya, kitne din lage?"
- **Use:** if the typical "days to approve" is longer than the days left to the verdict (74 days from today [computed, register F4]), a "firms paying" count of zero on 28 Feb says little about demand. The owner should note that before reading the verdict.

### Q-TF-11 (ASM-049, CL-14): remove "Plain-English and Hindi queries" from the subject and pitch, or test it after a demo?
**OWNER DECISION. CONCEDED (K1).**
- **Options:**
  - (a) Remove from subject, pitch and demo. Consequence: the "computed, not generated" trust answer (playbook L142) stays clean; no demo time on an unasked feature; nothing lost, since customers cannot reach it now (R2).
  - (b) Keep it hidden but ask one question after the demo ("Inme se kaunsi cheez kaam ki lagi, kaunsi pe bharosa nahi?") only if the firm itself asks about chat or AI. Consequence: a little data, no pitch cost.
  - (c) Re-enable and demo it. Consequence: breaks the owner's 21 Nov decision to show customers only what is sold, and adds "AI" to the pitch, which the critic says kills trial [simulated].
- **Recommended:** (a), with (b) as the fallback when a firm raises it.

### Q-TF-12 (ASM-052): the monthly cash limit for tools and APIs until 28 Feb, and the cost of automated GSTIN status lookup
**OWNER DECISION.**
- **Cost of a GSP or paid GSTIN-status API:** UNSOURCED. No figure is given; none should be quoted to a firm or used in planning until the owner has a written quote.
- **Options:**
  - (a) Keep statuses manual, with the remembered-status memory (A5). Cash Rs 0. Consequence: behind Tally F6 and Gen GST for this check (K7); for a firm with 100 buyers [claim, CA1] the first month is slow, later months only re-check actives every 30 days.
  - (b) Let the checker read a status list the firm already gets from Tally F6 or its GST tool (an export file). Cash Rs 0, build hours [estimate: 3-6]. Consequence: reuses the incumbent's lookup instead of competing with it. Under "evidence before building", only after 2+ firms say they would use it.
  - (c) Buy GSP or API access. Cash UNSOURCED; contract and approval time. Consequence: likely not possible inside 74 days on little cash [estimate].
  - Automated scraping of the GST portal is excluded by owner decision, so it is not an option.
- **Recommended:** (a) now; ask Q-TF-08 to learn whether (b) is wanted.

### Q-TF-13 (ASM-059, CL-04): would you run the checker yourself on your laptop, or want the owner with you? Would your IT allow an HTML file from WhatsApp?
**EXTERNAL INPUT.**
- **Ask whom:** every firm before the real-file step; ask the firm's IT person directly where one exists.
- **Exact words:** "Ye checker aap khud apne laptop pe chalaoge, ya chahoge main saath baithun? Aapke IT wale kisi WhatsApp se aayi HTML file ko kholne denge? Agar website se download ho aur uska code check ho sake, tab?"
- **Use:** if IT blocks the file, the answer depends on Q-TF-17, not on more pitching.

### Q-TF-14 (ASM-061, CL-29): does "checker inside the app" mean browser-only processing behind a login?
**OWNER DECISION.**
- The owner has already decided the checker stays local with no upload. That rules out any version where sales data goes to the server.
- **Options:**
  - (a) Same browser-only code, served behind the app login; the server never receives the file. Consequence: "one login" and "uploads nothing" both hold, but only if proven by the Q-TF-07 test on the in-app version. The served page can change at any time, which is weaker for a firm's IT than a fixed file with a published hash.
  - (b) Keep it as a separate file and link to it from the app. Consequence: no build; "one login" stays unmet for CA1.
  - (c) Server-side checker. Excluded by owner decision.
- **Recommended:** write (a) down as the only allowed meaning, and build nothing until the verdict rule allows it ("build only what a real file proved"). For this critic's segment the in-app move adds nothing [simulated, critic's CL-07 view].

### Q-TF-15 (ASM-065, CL-27): at the first free run, say the future price out loud and log the reaction
**TEST.**
- **Prerequisite (owner decision, CONCEDED that it is missing):** one sentence with one number, chosen before the next interview. Candidates: the playbook's "Rs 25-40k a year per firm, unlimited clients" [claim, playbook L139], or a lower first-year design-partner price. Without it there is nothing to say out loud.
- **Test:** at each of the next free real-file runs, say "Abhi free hai. Baad mein poori firm ke liye saal ka X hoga." Log the reaction word for word in the tracker.
- **Cost:** Rs 0, one sentence per meeting.
- **Pass bar:** the first 3 firms that hear it [estimate threshold] do not answer "phir nahi chahiye" or "free hi rakho". If 2 of 3 do, the 15 Jan money ask needs a lower number or a different shape (Q-TF-24).

### Q-TF-16 (CL-28, ASM-040, ASM-041): which GST error did your current tool miss in the last 3 months, found later by the portal or a notice?
**EXTERNAL INPUT.**
- **Ask whom:** every firm that already pays for a GST tool.
- **Exact words:** "Aapke current tool ne pichhle 3 mahine mein kaunsa GST error nahi pakda, jo baad mein portal ya notice se pata chala? Kaunsa client, kitna nuksaan, kitna time?"
- **Use:** if a firm cannot name one, AcctQAI has no wedge in that firm. That is a valid result, not a failed interview.

### Q-TF-17 (CL-04, ASM-045): can the checker be published so a firm can verify it (download plus hash, or public source)?
**OWNER DECISION.**
- **Options:**
  - (a) Host the file on the website, publish its SHA-256 next to it, and stop sending the file over WhatsApp. Cost: about 1 hour [estimate]. Consequence: proves the file is the one the owner built; does not prove it is safe.
  - (b) Publish the checker's source (`tools/gstr1-check/`) on a public repo. Cost: about 1-2 hours of review for secrets [estimate]. Consequence: a firm's IT can read it and rebuild it; the checker is not the proprietary template library named in CLAUDE.md, so little IP is lost [estimate]. Competitors can copy it.
  - (c) (a) + (b) + the Q-TF-07 screenshot. Consequence: the strongest answer to "unknown HTML file" for a metro IT team.
  - (d) Keep sending the file. Consequence: the critic predicts metro IT blocks it [simulated]; for small firms without IT it may not matter.
- **Recommended:** (a) now, because it is cheap and also helps small firms; (b) only if a real firm's IT asks (Q-TF-13).

### Q-TF-18 (CL-22, ASM-039, ASM-046): ask CA1 which vendor, which version, what they answered, and for a screenshot
**EXTERNAL INPUT. CONCEDED (K6):** CL-22 is hearsay and stays out of every pitch until answered.
- **Ask whom:** CA1, by message, this week. These are already open follow-ups in the meeting notes (A9), unanswered for 24 days [computed: 22 Nov to 16 Dec].
- **Exact words:** "Aapne bataya tha ki software vendors ko ye upload wali problem bataai thi. Kaunsa software tha, kaunsa version? Unhone kya jawab diya? Last baar jab total match nahi hua, uska screenshot ya error report bhej sakte ho?"
- **Use:** tells the owner whether the gap is real (the tool cannot do it), a usage gap (the feature exists, the team does not use it), or a version gap.

### Q-TF-19 (segment): of the next 10 interviews, how many already pay for a tool with pre-upload checks? Score them apart
**OWNER DECISION** (a scoring rule set before the interviews, so it cannot be bent after).
- **Options:**
  - (a) Add a tracker column "pays for pre-upload GST tool: yes/no", and write now: "If tool-paying firms score clearly lower on pain and willingness to run a real file than tool-less firms, stop pitching them and ask them only for referrals." Cost: 10 minutes. Consequence: a clean segment answer by 28 Feb, if enough of each kind are interviewed.
  - (b) Treat all firms as one group. Consequence: a mixed average that hides which segment to chase.
- **Recommended:** (a). Note the sample is small: with 10 interviews split two ways, the result is a direction, not proof [estimate].

### Q-TF-20 (CL-41): does the portal still drop lines silently, or does its error report name the bills?
**EXTERNAL INPUT** (same need as register Q-002 and Q-003).
- **Ask whom:** CA1, and any GST manager who had a mismatch in the last two months.
- **Exact words:** "Last baar upload ke baad total match nahi hua, tab portal ne kya dikhaya? 'Processed with error' ka error report download kiya tha? Usme bill ka number aata hai? Screen dikha sakte ho?"
- **Why:** CA1 said "no list of what was dropped" [claim, meeting notes]; secondary guides say the portal gives a per-transaction error report after about 10-20 minutes (T12). If the report names the bills, the checker saves one wait and one re-upload, not a bill-by-bill hunt. The pitch then shrinks to match.

### Q-TF-21 (solo-founder risk): what worries you about a tool from a single builder? Phone on the 11th, data export, code escrow?
**EXTERNAL INPUT.**
- **Ask whom:** every firm, near the end, after trust is built.
- **Exact words:** "Ek akele banane wale ka tool use karne mein aapko kya darr hai? Kya chahiye: 11 tarikh ko phone uthane ki guarantee, data export, ya source code kisi ke paas rakha ho?"
- **What the owner can honestly say today:** the local checker has no network calls on static reading [measured, R1], so it keeps working if the owner stops. The hosted app does not. The owner should not promise phone cover on the 11th without counting weekly hours first (register Q-050).

### Q-TF-22 (team training, multi-user): how long does training take, who trains, how many users? Does the app support more than one user per firm?
**EVIDENCE** (for the product half). The training half is one more line in the interview.
- The data model supports several users per firm with roles [measured, A8]. The team-invite screen was removed from the customer UI on 21 Nov 2026 [measured, A8]. So today a firm cannot add a second staff member by itself.
- **CONCEDED.** A firm cannot become a "monthly user" across its team while only one login exists. For a pilot, the owner can add a second user by hand; a 30-minute check on the demo account [estimate] confirms that a second user sees the same practice page. Bringing the invite back waits until a real firm asks for a second user.
- Interview line: "Naya tool aaye toh team ko sikhane mein kitna time lagta hai? Kaun sikhata hai? Is kaam ke liye kitne log isse chalayenge?"

### Q-TF-23 (DPDP): have clients asked which software holds their data? What will you require from vendors once DPDP duties apply?
**EXTERNAL INPUT.**
- **Ask whom:** every firm, plus one web check by the owner.
- **Exact words:** "Clients ne aapse kabhi pucha ki aap unka data kaunse software mein daalte ho? DPDP ke baad aap vendors se kya likhwa ke loge?"
- **Web check:** the critic's "about May 2027" comes from secondary sources (T13). The owner should read the notified DPDP Rules text and its commencement clause before quoting any date to a firm. Until then, the date is [claim, secondary] and is not used in the pitch.
- **Owner-side prep, independent of the answer:** a one-page data processing letter (what is stored, where, for how long, sub-processors from A1, delete-on-request) costs about 2-3 hours [estimate] and is needed for Q-TF-04 anyway.

### Q-TF-24 (price shape): free local checker, fixed annual fee, per client per month, or "we run it for you" per client? Which is rejected outright?
**EXTERNAL INPUT.**
- **Ask whom:** every firm after a real-file run, together with Q-TF-09.
- **Exact words:** "Aap kaunsa model pasand karoge: (a) free checker, sirf aapke laptop pe; (b) saal ka fixed fee, poori firm; (c) per client per mahina; (d) hum aapki team ke liye chalayein, per client fee? Kaunsa bilkul nahi chalega?"
- **Limits the owner must keep:** no findings-based or contingent fee (playbook L14, register C-6). Option (d) must be worded as "for your team, under your name", never as a service a client could buy without the CA (owner decision).

### Q-TF-25 (export compatibility): can the checker read the GSTR-1 export of Clear and Gen GST?
**TEST.**
- **Known today** [measured, A7]: JSON in the portal / offline-tool shape is read as is; CSV in offline-tool or sales-register shape is read by column heading; `.xlsx` is not accepted.
- **Unknown:** whether Gen GST's upload JSON uses the portal schema [estimate: likely, since it is made for portal upload], and whether Clear exports a portal-shape JSON at all, or only Excel.
- **Test:** during the Q-TF-01 trials, export one GSTR-1 file from each tool and drop it into the checker.
- **Cost:** +1 hour on top of Q-TF-01 [estimate], Rs 0.
- **Pass bar:** loads with zero hand edits and the same line count as the tool shows. If Clear gives only `.xlsx`, the fallback "save as CSV" is one extra step the firm must accept; ask whether they would.

### Q-TF-26 (HSN master freshness): how will a firm get HSN updates, and does the page show its "as of" date?
**EVIDENCE.**
- The page shows the date on screen: "Built in: N official HSN/SAC codes, GST portal list of <date>" [measured, A6].
- The master is refreshed by `update-hsn.py` from the portal's `HSN_SAC.xlsx`, recording its Last-Modified date [measured, A6]. The file on disk is dated 22 Nov 2026 [measured].
- Updates reach a firm only as a new HTML file, because the page makes no network calls by design [measured, R1]. There is no auto-update, on purpose.
- **Open, OWNER-side:** a refresh rhythm (for example, re-run the script before each 11th and republish with a new hash, Q-TF-17). Cost per refresh about 15 minutes [estimate]. Until a real file is run, nobody knows whether a stale or incomplete master causes false flags on valid HSNs; Q-TF-01 and the first real file will show it.

---

## 3. What I keep, and why

- **The one possible edge for this segment is narrow:** naming the exact bills the portal will drop, with their rupee total, before upload. It is unproven against incumbents (Q-TF-01) and against the portal's own error report (Q-TF-20). Both are cheap to check: about one day of the owner's time plus two interview questions [estimate].
- **The local, no-upload checker is the only part a metro firm can try without a vendor review.** Making it verifiable (Q-TF-07 screenshot, Q-TF-17 hash) is cheap and also helps small firms.
- **The hosted app is not ready for a privacy-careful firm.** Three fixes come before any real-file request there: consent at upload (Q-TF-06), correct residency wording (Q-TF-05), and a one-page data letter (Q-TF-23).

## 4. Count

26 questions answered [computed: 15 assumption questions + 11 extras]. By type:
- EVIDENCE: Q-TF-05, 22, 26 = 3
- TEST: Q-TF-01, 07, 15, 25 = 4
- OWNER DECISION: Q-TF-06, 11, 12, 14, 17, 19 = 6
- EXTERNAL INPUT: Q-TF-02, 03, 04, 08, 09, 10, 13, 16, 18, 20, 21, 23, 24 = 13
- Total: 3 + 4 + 6 + 13 = 26 [computed].

Concessions: 9 full or partial (K1-K9), 1 left open (K10). Unsourced: the cost of GSP or paid GSTIN-status access (dropped, not estimated); the exact Groq site per request.
