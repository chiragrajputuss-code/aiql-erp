# 11 smallgst: Round b) answers

Author of the subject, answering the small GST-heavy proprietor firm (Tier-2) critic, `10_smallgst_questions.md`. Written 2026-12-16.
Reads: `00_subject.md`, `01_register.md`, `10_smallgst_questions.md`, the baseline files, and the checker source in `tools/gstr1-check/` (read-only).

**SIMULATED PANEL.** The critic is a simulated persona. Every "a firm like mine would…" in the questions file and here is a **hypothesis for a real interview, never evidence**. The only customer evidence is one interview (CA1). Nothing below counts toward the 28 Feb 2027 verdict.

**Number tags.** [measured] = from the panel's measured facts or from reading the repo (file and line given). [verified] = checked on the web, URL given. [computed] = arithmetic shown. [estimate] = a labelled guess. [claim] = quoted from the subject or baseline, not verified. **UNSOURCED** = a number I cannot source, so it is dropped or replaced.

**Label for each answer:** EVIDENCE | TEST | OWNER DECISION | EXTERNAL INPUT. One label per question. "Changes" says what the subject or plan changes as a result.

---

## 0. New facts checked for this file

| # | Fact | Tag | Source | Bears on |
|---|---|---|---|---|
| A-F1 | The checker's rate list is 0, 0.1, 0.25, 1, 1.5, 3, 5, 6, 7.5, 12, 18, 28 and 40 percent. So a real file with 40%, 3% or 12% lines does not get a false "not a GST rate" flag | [measured] | `tools/gstr1-check/core.js` L20-21 | Q-SG-08, ASM-008 |
| A-F2 | The checker stores its memory of cancelled buyers with `localStorage`, which is one browser on one machine | [measured] | `tools/gstr1-check/page.html` L142-143 | Q-SG-31, ASM-016 |
| A-F3 | There are no matches for "1A", "GSTR-1A", "3B" or "amend" in `core.js`, `page.html`, `errors.js` or `formats.js` | [measured] by grep | `tools/gstr1-check/` | Q-SG-32, ASM-063 |
| A-F4 | The HSN master (1.5 MB) is built into the single HTML file at build time. A newer HSN list means a rebuild and a new copy on every laptop | [measured] | `tools/gstr1-check/build.mjs` L7; `data/hsn-master.json` (1,512,567 bytes); `dist/gstr1-check.html` (1,613,862 bytes) | 2b step 1 [UNDEFINED] in the critic's walk |
| A-F5 | The fix the checker gives for a cancelled buyer starts "Confirm with the buyer and on the GST portal first. Only if the registration was really cancelled before the invoice date, report it as B2C" | [measured] | `core.js` L142 | Q-SG-25 |
| A-F6 | The CA pipeline tracker holds only the template's `[EXAMPLE]` row and no real CA. The verdict scoreboard is filled for one week only (29 Nov) | [measured] | `outreach/ca-pipeline-tracker.csv` (16 lines, no real rows); `outreach/90-day-verdict.md` L42-45 | Q-SG-13, Q-SG-14, ASM-014 |
| A-F7 | The field note opens by addressing a content creator ("You titled a video in May…", "If they are useful for The Tax Table…"). It is in English | [measured] | `outreach/field-notes/field-note-01.html` | Q-SG-18, ASM-054 |
| A-F8 | Public summaries of the GSTN Table 12 advisories say the cross-table HSN checks are still in **warning mode** (filing goes ahead). The blocking rules are: the B2B tab of Table 12 cannot be blank if B2B supplies are reported, and a description is needed against the HSN. I found no 2026 advisory that moved the checks to blocking. The state advisory index I could see ends at Feb 2026 | [verified], with a gap | https://www.mahagst.gov.in/en/gstn-advisory ; https://www.taxmann.com/post/blog/gstn-issued-new-advisory-on-table-12-of-gstr-1-or-gstr-1a-manual-entry-of-hsn-will-not-be-allowed/ ; https://www.caclubindia.com/news/gstn-rolls-out-phase-iii-changes-to-table-12-of-gstr-1-gstr-1a-effective-february-2025-24424.asp ; https://www.angelone.in/news/economy/new-gstr-1-filing-glitch-b2b-hsn-code-mandatory-creating-issues-for-b2c-businesses | Q-SG-04, ASM-004 |
| A-F9 | Tally's help page: bulk GSTIN validation needs an e-Invoice or e-Way Bill login, and shows the portal's reply in a "GSTIN/UIN Status" column. For checking one party during voucher entry it lists "registration type, status". It does not say in so many words that "cancelled" appears | [verified] | https://help.tallysolutions.com/tally-prime/gst-master-setup/how-to-validate-gstin-and-hsn-online-in-tallyprime/ | Q-SG-07, Q-SG-09, ASM-046 |
| A-F10 | The demo instructions tell the presenter to "mark the two cancelled buyers from `buyer-gstin-status.csv`" before the checker runs. A demo done that way shows a cancelled-buyer catch that a real firm does not get on its first night | [measured] | `demo-firm/README.md` L69-71 | Q-SG-05, Q-SG-19, CL-35 |

---

## 1. Where the critic is right: CONCEDED, and what changes

| # | Concession | What changes in the subject or plan |
|---|---|---|
| K-1 | **On night 1, the checker cannot catch a cancelled buyer before upload** unless someone marks it [measured SG-F8, A-F10]. The 34/34 [measured] includes cancelled buyers that the presenter marked by hand from an answer file. | Subject L12 changes to: "names bad GSTIN format, short or unknown HSN and wrong tax type before upload. A cancelled buyer is caught before upload only once it is known (marked, or learned from an earlier portal rejection in the same browser)." In the demo, run once with nothing marked and say what it misses. |
| K-2 | **The portal already names the failing records** in its error report [verified SG-F1]. CA1's "no list of what was dropped" is either about how the team actually works or a misunderstanding, not a fact about the portal. | The pitch line changes from "the portal gives no list" to "the same list, **before** upload, in plain words, with rupees, plus the portal's report made readable afterwards". Whether that is worth money is Q-SG-02/03, not something to assume. |
| K-3 | **On staff cost alone, the GSTR-1 hunt is worth about 1x a ₹1,000/month price** for the persona firm [computed by the critic from labelled estimates]. To pass the owner's 20x rule (pain-log L50-52) at ₹1,000/month, the tool must save ₹20,000 a month = 230 staff hours at ₹87/h [computed: 20,000 / 87 = 229.9]. At ₹500/month: 115 hours [computed: 10,000 / 87 = 114.9]. One GSTR-1 hunt a month cannot do that. | The GSTR-1 checker is **not** pitched as an hours-saver for a small firm. If it sells, it sells on something else (deadline-night queue, 3B lock, reputation), and none of those is measured. See Q-SG-10, Q-SG-27 and owner decision D-2. |
| K-4 | **The playbook price (₹25,000-40,000 a year) has no source for a GST-return proprietor firm.** The playbook bases it on audit-tool market rates (playbook L21). | That price is withdrawn from small-firm conversations. The 15 Jan ask uses whatever price Q-SG-28/29 produce (decision D-1). |
| K-5 | **"Inside the app, one login" does not answer a small firm's "one tool"**, if "one tool" means where they file. AcctQAI never files (owner decision). | "One place" leaves the small-firm pitch until Q-SG-23 shows what "everything" means. The in-app checker build stays behind evidence (owner rule). |
| K-6 | **The field note does not reach a Tier-2 proprietor** [measured A-F7]. | It is not sent to proprietors. No new asset is made (memory note: no more assets). Proprietors get a plain WhatsApp message with the broken-file ask (playbook L38-46) and the "bring last month's rejected file" offer (Q-SG-22). |
| K-7 | **Nothing is logged** [measured A-F6]. The verdict cannot be scored from files that are empty. | From today, every ask goes into `ca-pipeline-tracker.csv` on the day it is sent. |
| K-8 | **Checker memory lives in one browser** [measured A-F2]. The month-2 saving depends on the same laptop being used. | The setup advice for a firm: one "upload laptop" for GSTR-1. A shared list (export/import) is not built until a firm has used the checker twice (owner rule: evidence first). |
| K-9 | **The checker says nothing about GSTR-1A or the 3B lock** [measured A-F3]. | The "fix in 1A before 3B" message is a candidate, not a build. Q-SG-21 and Q-SG-32 decide. |
| K-10 | **33 questions do not fit in a 20-minute interview.** | Section 3 gives one 8-question card for the next small-firm interview. The rest are owner tasks, spikes or later questions. |

**UNSOURCED, dropped or replaced**
- "The error report arrives 20 minutes after upload" (pain-log L73-74) [claim]: **UNSOURCED**. Dropped. The scenario walk uses it as "5-20 min". Replace it with the time measured at the first real file (Q-SG-05).
- "Most teams work from the total mismatch instead" (pain-log L74): **UNSOURCED**. It is one firm's account at most. It becomes Q-SG-03.
- Playbook "market rate ₹25,000-45,000 per firm": **UNSOURCED** for GST-return firms (K-4).
- The persona's ₹18,000 salary, 10 mismatches a month, 60-90 minutes per hunt and 150 clients: all [estimate] by the critic. I keep them as labelled guesses and do not quote them to any CA.

---

## 2. Answers, in order

### Q-SG-01: How many clients' GSTR-1 totals did not tie in the last 3 months? **EXTERNAL INPUT**
- **Ask whom:** each of the next 3 firms (strangers if possible, ASM-057), and CA1 again.
- **Ask exactly:** "Pichhle 3 mahine mein kitne clients ka GSTR-1 upload ke baad total match nahi hua? Naam mat batao, sirf ginti: trader kitne, manufacturer kitne, service kitne?" Write the count and the client total ("X of Y GST clients").
- **What decides it:** if 2 of 3 firms name 3 or more clients a month [estimate threshold], the pain is a repeating one. If most say "1 or 2, sometimes", it is a nuisance (persona hypothesis K-3). Ask before GSTR-1 is mentioned (Q-055).
- **Evidence today:** CA1, one firm, "har baar" on trading clients [claim]. No count.

### Q-SG-02: What did the portal show the last time totals did not tie? **EXTERNAL INPUT**
- **Ask whom:** the same firms, plus a screen. Ask for the last "Processed with Error" screenshot or the error zip (no client data needed if it is scrubbed).
- **Ask exactly:** "Last time total nahi mila, portal pe kya likha aaya? 'Processed with Error'? 'Generate error report' dabaya? Usme bill number tha? Screenshot dikha sakte ho?"
- **What decides it:** if the error report named the bills, the checker's value is "before upload, readable" (K-2), not "the only list". If the team never clicked it, Q-SG-03 decides whether that is habit or a gap.
- **Evidence today:** the report exists [verified SG-F1]. The checker already reads it (`errors.js`; sample `samples/portal-error-report.zip`) [measured: file present].

### Q-SG-03: Do they open the error report, and how long does reading it take? **EXTERNAL INPUT**
- **Ask whom:** the person who actually does the upload (junior or senior), not only the proprietor.
- **Ask exactly:** "Error report kholte ho? Kis mein: Notepad, Excel, software? Ek report padhne mein kitne minute?"
- **What decides it:** if reading takes 10 minutes or less [estimate], the post-upload saving is small, and only the pre-upload catch is worth anything. If they skip it and go by trial and error, show the readable report on their own zip (Q-SG-22) and time both ways.

### Q-SG-04: Does a wrong or short HSN drop a line, warn, or block today? **TEST**
- **Evidence so far:** public summaries say the HSN cross-checks are in warning mode and filing goes ahead. The B2B tab and the description are mandatory [verified A-F8]. No 2026 change found, but the advisory index I saw ends at Feb 2026 [verified, with a gap].
- **Cheapest test:** (1) Read the GSTN advisory list on the GST portal for anything after Feb 2026 on Table 12: 30 minutes, ₹0 [estimate]. (2) At the first real-file session (Q-SG-05), look in that firm's error report for records rejected **for HSN**. Count them. Cost ₹0 extra. The owner has no GSTIN of their own to test against, and saving a draft on a client's GSTIN is the CA's decision, not the owner's.
- **Pass bar:** if no HSN-caused rejection appears in the first 2 real error reports and no advisory moved to blocking, the pitch drops "HSN lines the portal will drop" and keeps "HSN warnings to clean before you file". The GSTIN half stays.
- **Changes now:** the subject says "drop **or flag**", which is already right. The CA1 mechanism ("silently drops lines with a wrong HSN") is marked [claim, unverified] everywhere it is quoted.

### Q-SG-05: On the first real rejected file, how many were named before upload, missed, or wrongly flagged? **TEST**
- **What:** run the checker on a real GSTR-1 JSON **before** looking at its error report, with no buyers marked. Then load the error report and compare.
- **Cost:** 1.5-2 hours with the CA, in person, on the CA's laptop [estimate]. ₹0 plus travel. The file never leaves the CA's machine.
- **Pass bar:** (a) 0 flags on records the portal accepted. (b) Every portal rejection that belongs to a rule class the checker has (GSTIN format, HSN, tax type, duplicate, rate) is named in advance. (c) Cancelled-buyer rejections are counted apart as "learned, not predicted" (K-1). One false flag means stop showing the checker until the rule is fixed.
- **Blocker:** CA1's files were promised on 22 Nov and have not arrived after 24 days [computed: 8 days to 30 Nov + 16 days in Dec = 24]. Use the next firm that says yes. Do not wait on one person (playbook L146).

### Q-SG-06: Do 3 real exports from 3 firms load with no hand fixing? **TEST**
- **What:** the broken-file ask (playbook L38-46). Collect a Tally XML, an offline-tool CSV and a sales-register Excel from 3 different firms (scrubbed is fine). Load each in the checker.
- **Cost:** 3 asks plus 1-2 hours per file to diagnose [estimate]. ₹0.
- **Pass bar:** 3 of 3 load clean: keep "reads Tally XML". 2 of 3: fix the failing format before showing it to anyone. 1 or 0: change "Tally XML (beta)" to "portal JSON; other formats being tested".
- **Evidence today:** every sample in `tools/gstr1-check/samples/` was made by the owner [measured: 8 files listed, all generated].

### Q-SG-07: How do firms learn a buyer's GSTIN is cancelled today? **EXTERNAL INPUT**
- **Ask whom:** the senior who does the GSTR-1 hunt.
- **Ask exactly:** "Buyer ka GSTIN cancel ho gaya, ye kaise pata chalta hai? Har mahine check karte ho, ya portal reject kare tab? Kitne buyers, kitna time? Tally mein 'Validate GSTIN' chalate ho?"
- **What decides it:** if the answer is "when the portal rejects it", the checker's learn-from-rejection memory (K-1) fits how they already work, and month 2 is the real saving. If they check every month in Tally [verified A-F9: the feature exists], the cancelled-GSTIN half of CA1's pain is already covered for them, and the pitch falls back to HSN, typos and tax type.

### Q-SG-08: Which rates and old-rate credit notes show up in real files? **EVIDENCE**
- **Partly answered:** the checker accepts 0, 0.1, 0.25, 1, 1.5, 3, 5, 6, 7.5, 12, 18, 28 and 40% [measured A-F1]. A real file with 40%, 3% or 12% does not get a false rate flag.
- **Still open:** old-rate credit notes (28% or 12% items issued before 22 Sep 2025 and returned after) are not in the demo data (README L17). Whether the checker handles them correctly is unknown. This is folded into Q-SG-05: a real file covering a period with returns of pre-September stock. ₹0 extra.
- **Changes:** "two-slab" in the subject becomes "5% and 18% are the main slabs; 40% and some others also apply [verified register F3]".

### Q-SG-09: Catch it at entry in Tally, or before upload? Do they use Tally's GSTIN validation? **EXTERNAL INPUT**
- **Ask whom:** CA1 first (their own proposed fix, meeting L29-30), then the next 3 firms.
- **Ask exactly:** "Galat HSN ya cancelled GSTIN kab pakadna chahoge: Tally mein entry ke waqt, ya upload se pehle? Tally ka GSTIN validate (F6) use karte ho? Login hai (e-invoice / e-way bill)? Nahi toh kyun?"
- **What decides it:** if 2 of 3 firms want it at entry and already have the Tally login, the right product is inside Tally. The verdict rules call that a "new direction" (verdict rule 4) and it is not built in this window. If they have no e-Invoice or e-Way Bill login (small traders below the e-invoice threshold may not [estimate]), Tally's bulk check does not reach them [verified A-F9: it needs that login], and an upload-time check has room.

### Q-SG-10: How many minutes did the last fix take, who did it, and until what time? **EXTERNAL INPUT**
- **Ask whom:** the proprietor and the person who did it. Ask about the last real case, not "usually" (ASM-019).
- **Ask exactly:** "Last time total nahi mila, theek karne mein kitne minute lage? Kisne kiya? Raat ko kitne baje tak ruke?"
- **What decides it:** CONCEDED (K-3): minutes alone will not pay for the tool at small-firm salaries. This question is kept to confirm or reject that maths with a real number, and to find who loses the evening (proprietor or junior). A proprietor's own evening is valued differently from a junior's hour [estimate]. That is a hypothesis for Q-SG-27.

### Q-SG-11: For one trader client last month, hours of entry vs checking vs filing? **EXTERNAL INPUT**
- **Ask whom:** the accountant who handles that client.
- **Ask exactly:** "Pichhle mahine, ek trader client: bill entry kitne ghante, checking kitne ghante, filing kitne ghante? Usually nahi, pichhle mahine ka."
- **What decides it:** if entry is more than half the hours at 2 of 3 firms, the honest finding is "the hours are in data entry". Under the verdict rules OCR is a new direction and is not built (verdict rule 4). It gets written up as a learning, and the checker is not stretched to cover it.

### Q-SG-12: What language do juniors use, and in what form does the client report go out? **EXTERNAL INPUT**
- **Ask whom:** proprietor and one junior, at Gujarati- and Hindi-speaking firms.
- **Ask exactly:** "Juniors software kis bhasha mein chalate hain? Client ko report kaise jaati hai: Gujarati, Hindi, English PDF, ya WhatsApp voice note?"
- **Evidence today:** the checker screens have no Devanagari or Gujarati script [measured: grep of `page.html` for those Unicode ranges returned 0]. Hindi exists only in the query feature (CLAUDE.md), which is not the checker.
- **Changes:** "Hindi support" is removed from the small-firm pitch until a firm asks for it. No Gujarati is built without a real firm asking (evidence first).

### Q-SG-13: Of the next 10 asks, how many give a slot within 7 days, and which dates get refused? **TEST**
- **What:** log every ask in `ca-pipeline-tracker.csv` on the day it is sent (K-7): date sent, channel, reply date, slot offered, dates refused.
- **Cost:** 2 minutes per ask [estimate]. ₹0.
- **Pass bar:** 4 or more of 10 give a slot within 7 days [estimate threshold]. Fewer than 2 in December means interviews move to 1-10 January, and asks are sent now for those dates.
- **Changes:** no asks for calls on the 10th-11th, 18th-20th or 28th-31st of December [context: GSTR-1 due on the 11th, GSTR-9 due on the 31st].

### Q-SG-14: How many asks went out between 22 Nov and 16 Dec, by which channel, and how many replied? **EVIDENCE**
- **Evidence:** the tracker has no real rows and the scoreboard is filled for 29 Nov only [measured A-F6]. **The number is not recorded anywhere in the repo.** That is the answer, and it is CONCEDED (K-7).
- **Owner action:** rebuild the count from WhatsApp, LinkedIn and email sent items. 30-45 minutes [estimate]. Then fill the 6 Dec and 13 Dec scoreboard rows.
- **What it changes:** at 1 interview in about 4 weeks [claim] against 9 more needed in 74 days [computed register F4], the weekly target is 1 conversation a week [computed: 9 / 10.6 = 0.85]. The plan may not add any build task in a week that has 0 asks logged (verdict rule 2).

### Q-SG-15: Which of (a) own laptop, (b) owner sits beside them, (c) send the file is acceptable? **EXTERNAL INPUT**
- **Ask whom:** every firm, before asking for any file.
- **Ask exactly:** as written in Q-SG-15, plus "Client se poochna padega? Kaunse option ke liye?"
- **Plan change now:** "run it for them" (plan step 3) gets **(b) as the default**: the owner sits with the CA, the file stays on the CA's laptop, the CA reads every finding. Option (c) is offered only if the firm asks. This matches the owner's rule (no storage without consent) and the local checker. For the hosted 2B module, (b) on the CA's own login is the only version offered to a small firm, because the persona hypothesis says they refuse uploads (to be tested).

### Q-SG-16: After the first run, does the firm run it again before the next 11th without a reminder? **TEST**
- **What:** after the first real run, send no reminder. On the 12th, ask one neutral question: "Is mahine GSTR-1 kaisa gaya?" Log whether the checker was used and on how many clients.
- **Cost:** ₹0. One message.
- **Pass bar:** counts toward the verdict only if used on real data twice without being asked (verdict L21). Because the checker is local, the owner cannot see use. The firm's own word is the only source, and that is a known weakness.
- **Note:** quarterly filers (Q-SG-20) cannot use it monthly. A firm with mostly QRMP clients can only pass on monthly-filer clients or IFF.

### Q-SG-17: The owner's free hours a week until 28 Feb, and hours per hand-run month. **OWNER DECISION**
- **Needed first:** the owner writes one number: free hours a week [unknown; the context says "limited"].
- **Options:**
  - (A) **Conversations first:** 1 interview plus 1 real-file sit-in a week, before any build hours. Consequence: no in-app checker, no GSTR-9, no 2B screen before the 15 Jan price ask. Fits verdict rules 1-2.
  - (B) **Split:** half conversations, half the 2B attach fix (README L86-88). Consequence: the hosted module becomes self-serve for 2+ clients, which only matters if a firm agrees to upload (Q-SG-15).
  - (C) **Build first:** the in-app checker. Consequence: breaks "build only what a real file proved" (C-3 in the register) with 0 real files [measured].
- **My recommendation as author:** (A). A sit-in (Q-SG-05) costs about 2 hours [estimate] and also counts toward the verdict as "a real file tested".

### Q-SG-18: Did any reply come after the deck or field note? Is the field note in Gujarati or Hindi? **EVIDENCE**
- **Evidence:** the field note is in English and addressed to a content creator [measured A-F7]. Replies by asset type are not recorded (Q-SG-14). CONCEDED (K-6).
- **Changes:** no deck or field note goes to proprietors. The message is plain text plus one concrete offer (Q-SG-22).

### Q-SG-19: After the demo, "did anything look fake, did it look like your clients?" **EXTERNAL INPUT**
- **Ask whom:** any firm that sees the generated demo.
- **Ask exactly:** "Isme kuch nakli laga? Aapke clients jaisa laga ya bade clients jaisa?"
- **Known gap:** 6 of 8 demo clients are above ₹5 crore [computed SG-F6], and the cancelled buyers were pre-marked (A-F10). The demo looks like a mid-size firm's book.
- **Changes:** for small firms the generated demo is the fallback, not the opener (Q-SG-22). When it is shown, use the two smallest clients (₹4.1 Cr and ₹3.2 Cr turnover [claim README]) and run the checker with nothing marked.

### Q-SG-20: How many GST clients are monthly vs quarterly (QRMP), and do quarterly ones file IFF? **EXTERNAL INPUT**
- **Ask whom:** every small firm, in the first 2 minutes.
- **Ask exactly:** as written.
- **Why it decides things:** QRMP is open up to ₹5 crore [verified SG-F5]. If 70% or more of a firm's GSTR-1 clients are quarterly [estimate threshold], "monthly use" for that firm means a handful of clients. The verdict's "use" is "ran it on real data twice, without being asked" (verdict L21) and does not say monthly. So a quarterly firm can still count, but only after two quarter-ends, which may fall after 28 Feb [computed: the Oct-Dec quarter's GSTR-1 is due 13 Jan 2027, and the next is due in April 2027. QRMP due date of the 13th is an estimate, not verified here]. Small QRMP-heavy firms may not be able to show "use" before the verdict.

### Q-SG-21: When a bill drops, re-upload the same day or fix in GSTR-1A? What changed after the 3B lock? **EXTERNAL INPUT**
- **Ask whom:** the senior who handles 3B.
- **Ask exactly:** as written, plus "July 2025 ke baad 3B mein liability edit nahi hoti. Isse 10 tareekh ki raat ka pressure badha ya kam hua?"
- **What decides it:** if firms calmly fix in GSTR-1A, the deadline-night pain shrinks and the GSTR-1 lead weakens further. If the 3B lock made a wrong GSTR-1 costlier [verified register F1], the "before upload" check has a sharper reason than minutes.

### Q-SG-22: "Bring last month's rejected file" vs "see the demo": which converts? **TEST**
- **What:** for the next 6 asks, offer both, in this order: "Pichhle mahine ki rejected JSON aur error report le aaiye, usi pe dikhaunga, aapke laptop pe. Nahi hai toh demo dikhata hoon." Log which one each firm takes.
- **Cost:** ₹0. Logged in the tracker.
- **Pass bar:** if 2 or more of 6 bring a real file, the generated demo stops being the default opener. Every real file also counts toward the verdict's "firms with a real file tested".
- **Changes now:** plan step 1's "15-minute demo on a generated practice" becomes a fallback.

### Q-SG-23: What does "everything in one tool" mean, and would a check inside the step they already do answer it? **EXTERNAL INPUT**
- **Ask whom:** CA1 first (it is their objection), then every firm.
- **Ask exactly:** as written. Write the list in their words.
- **What decides it:** if "everything" includes filing at 2 of 3 firms, AcctQAI can never be "one tool" (owner decision: never files). The answer then has to be "no new place", which today only the local checker comes close to. If "everything" means "the checks, not separate subscriptions", the bundle (CL-28) holds for that firm. See K-5.

### Q-SG-24: For how many clients do they act in IMS themselves, and how many are left on "no action"? **EXTERNAL INPUT**
- **Ask whom:** the person who does IMS.
- **Ask exactly:** as written, plus "Galti se reject pichhle 3 mahine mein kitni baar hua?" (CL-21 frequency).
- **What decides it:** no action means deemed accepted when 2B is generated [verified SG-F9]. If a firm acts on fewer than 10% of clients [estimate threshold], the "do not reject" advice is out of the small-firm pitch, and "in 2B, not in books, ask the client" (the one finding CA1 accepted) stays.

### Q-SG-25: Who decides the cancellation date is before the invoice date, from which source, and can a non-CA verify it? **OWNER DECISION**
- **Facts:** the checker already defers this to the CA [measured A-F5]. The owner is a software engineer, not a CA (field note footer). The playbook asks the owner to verify every finding before a CA sees it (playbook L29).
- **Options:**
  - (A) **The owner never makes this call.** On a sit-in, the owner shows the portal's Search Taxpayer result (status and cancellation date) next to the invoice date. The CA decides. Consequence: fits "never replaces a CA" and the checker's own wording. A non-CA can check facts (a date is before another date) but not the treatment.
  - (B) A friendly CA reviews the owner's verification of the first 2 real months (register Q-051). Consequence: needs a CA's hours, which have not been offered.
- **My recommendation as author:** (A), and the playbook's "verify every finding" is narrowed to "check every fact the finding rests on; the CA judges the treatment".

### Q-SG-26: Does it matter who built it, and what would build trust? **EXTERNAL INPUT**
- **Ask whom:** every firm, at the end, after a real-file run if there was one.
- **Ask exactly:** as written.
- **Note:** the persona hypothesis ("I care whether it agrees with the portal on my last rejected file") is exactly what Q-SG-05 tests. If 2 of 3 firms name "a CA's review" or "an ICAI branch demo", that is a channel question for the owner (playbook D: one ICAI branch).

### Q-SG-27: Until what time does the team stay on the 10th night, and what happens to the other clients when one gets stuck? **EXTERNAL INPUT**
- **Ask whom:** proprietor and one junior, separately if possible.
- **Ask exactly:** as written, plus "Pichhle 3 mahine mein kisi client ka GSTR-1 late hua kyunki team doosre client mein atki thi?"
- **Why:** after K-3, the queue effect is the only plausible money story for the GSTR-1 check at a small firm, and nobody has measured it [UNDEFINED in the subject]. If 0 of 3 firms report a late filing or a past-midnight night in 3 months, the GSTR-1 check is a nuisance tool for small firms, and the lead pitch must change before anything is built.

### Q-SG-28: What do they spend on software a year, and what would the whole office pay a month for this? **EXTERNAL INPUT**
- **Ask whom:** the proprietor, **after** a real-file run, not before (ASM-065, playbook rule against early pricing).
- **Ask exactly:** as written. Record the figure they say first, in their words.
- **Anchor today:** the persona stack is about ₹15,500 a year [computed by the critic from verified Tally TSS and conflicting Gen GST sources]. The verdict counts any payment, even ₹500 (verdict L22).
- **Changes:** see owner decision D-1 below. No price is said before the firm names theirs.

### Q-SG-29: One-time fee plus yearly update, or monthly subscription? **EXTERNAL INPUT**
- **Ask whom:** the proprietor, together with Q-SG-28.
- **Ask exactly:** as written.
- **Why:** desktop GST utilities sell a one-time install plus small yearly updates [verified SG-F12, sources conflict]. A local HTML checker can be sold that way without any hosting. The hosted 2B module cannot. If 2 of 3 small firms prefer one-time, the 15 Jan ask to them is a one-time price for the checker alone (D-1 option C).

### Q-SG-30: Which software vendor did CA1 ask to fix the upload problem, and what did they say? **EXTERNAL INPUT**
- **Ask whom:** CA1 only (meeting follow-up L48 is still open: "Which Tally version? Does Tally's own GSTIN validation get used?").
- **Ask exactly:** "Aapne kis software wale ko bola tha ye upload problem theek karne ko: Tally, filing software, ya koi aur? Unhone kya kaha? Aapka Tally kaunsa release hai?"
- **What decides it:** if the vendor was Tally and CA1 is on a release with bulk validation but has no e-Invoice login (A-F9), the gap is access, not software. That is a smaller, cheaper problem and may not be one AcctQAI should sell into.

### Q-SG-31: Does a buyer learned as cancelled on laptop A show on laptop B? **EVIDENCE**
- **Evidence:** no. Memory is in `localStorage`, one browser on one machine [measured A-F2]. A private window keeps it only until the window closes (page.html L143 comment).
- **CONCEDED (K-8).** Change: setup advice is one upload laptop per firm. A shared list (export/import a small file, still local) is a candidate build only after a firm has used the checker twice.

### Q-SG-32: Does the checker read a GSTR-1A, and does it say "fix in 1A before 3B"? **EVIDENCE**
- **Evidence:** the checker source has no mention of GSTR-1A, 3B or amendments [measured A-F3]. It does not give that advice. Whether a GSTR-1A JSON parses is **untested**.
- **CONCEDED (K-9).** Next step if Q-SG-21 shows firms use 1A: one spike, about 2 hours [estimate], loading a 1A-layout JSON built from the public schema into the checker. Not before.

### Q-SG-33: What do firms do when a due date falls in Diwali week, and does the client pick up? **EXTERNAL INPUT**
- **Ask whom:** Gujarat-based firms in particular.
- **Ask exactly:** as written, plus "October ka GSTR-1 (11 Nov) is saal kaise gaya?"
- **Why:** the October 2026 deadline fell 3 days after Diwali [computed from verified SG-F7: 8 Nov to 11 Nov]. If firms say "we file what we have and fix in 1A later", that supports both Q-SG-21 and the persona's view that the phone-call step fails. If they say "we file early, before Diwali", the deadline-night story is weaker in October than in other months.

---

## 3. The card for the next small-firm interview (8 questions, about 20 minutes)

The rest are owner tasks (Q-SG-13, 14, 17, 25), spikes (Q-SG-04, 05, 06, 31, 32) or follow-ups. This card follows the pain-log order: firm, hours, ceiling, money, then show. No features are described before the show step (pain-log L42).

1. Q-SG-20: monthly vs quarterly clients (firm size, 2 min)
2. Q-SG-11: hours of entry vs checking vs filing, last month, one trader client
3. Q-SG-01 + Q-SG-10: GSTR-1 not tying in 3 months, count; the last one, minutes and who (do not say "GSTR-1" first. Ask "kaunsa kaam dobara karna pada?" and wait)
4. Q-SG-27: until what time on the 10th; did another client slip
5. Q-SG-02 + Q-SG-03 + Q-SG-07: what the portal showed; do they read the error report; how they learn about cancelled buyers
6. Q-SG-23: "ek tool mein sab" means which tasks
7. Q-SG-15: where they would run it, own laptop, sit-in, or send
8. **Show** (Q-SG-22): their own rejected file if they brought one, otherwise the smallest demo client with nothing pre-marked. Then Q-SG-28 + Q-SG-29 only if the show landed.

---

## 4. Owner decisions raised by this round

| # | Decision | Options and consequences | Author's recommendation |
|---|---|---|---|
| D-1 | **Price for a small GST firm at the 15 Jan ask** | (A) Keep ₹25-40k/yr: UNSOURCED for this segment (K-4). Likely "end of meeting" (persona hypothesis). (B) Whole office, monthly, priced from the firm's own answer to Q-SG-28 (the persona guessed ₹500-1,000 [estimate]). Counts toward the verdict, which needs any payment (verdict L22), but at that price 3 payers do not make a business [computed: 3 × ₹1,000 × 12 = ₹36,000 a year]. (C) One-time fee for the local checker plus yearly HSN updates (Q-SG-29). No hosting cost, fits "uploads nothing", but there is no monthly signal. | (B) or (C), whichever 2 of 3 firms name. Write the number down before 15 Jan (C-4 in the register). |
| D-2 | **Keep the 20x rule as a hard bar for small firms?** | Keep it: the GSTR-1 checker fails it for a small firm on staff cost (K-3), so either the lead changes or the segment changes. Treat it as a guide: then the non-hours value (queue, 3B lock, reputation) has to be measured (Q-SG-27, Q-SG-21) before it is claimed. | Keep it, and measure the queue before claiming anything else. The rule is the owner's, so the owner decides. |
| D-3 | **Is the small proprietor firm the first segment?** | Yes: matches the stated target (Tier-2/3, GST-heavy). Weakest price and QRMP problem (Q-SG-20). No: start with firms that have more monthly filers (the demo book looks like that, SG-F6). Consequence: a different list of people to ask. | Decide after 3 interviews, from Q-SG-20 and Q-SG-28 answers. Do not decide from this simulated panel. |
| D-4 | **The playbook's "verify every finding" when the owner is not a CA** | See Q-SG-25. | Check facts, never treatment. |

---

## 5. Cross-area points from the critic, answered briefly

| Point | Answer | Label |
|---|---|---|
| ASM-026: duplicate payments are irrelevant to GST-only clients with no bank data | Agreed as a hypothesis. Register Q-026 tests it. Duplicates leave the small-firm pitch until a firm says it holds payment data. | EXTERNAL INPUT (Q-026) |
| ASM-061: "inside the app" vs "local, no upload" | Already decided: the checker stays local (owner decision). Any "inside the app" version must process in the browser and pass the network-tab test (register Q-045, Q-061) before it is called local. | OWNER DECISION (already made) |
| ASM-022: the 2B attach bug blocks self-serve for 2+ clients | CONCEDED for self-serve. Plan step 2 ("the app with the firm's permission") is run as a sit-in on one client until fixed. Register Q-022 is the 30-minute test [estimate]. | TEST (Q-022) |
| ASM-047: price anchored on audit-tool rates | CONCEDED (K-4). | — |
| ASM-031: IMS advice matters only to firms that act | Agreed as a hypothesis. Q-SG-24 tests it. | EXTERNAL INPUT |

---

## 6. What the subject should say after this round (author's edits, for the synthesis)

- L12 (checker): replace "names the bills… the portal will drop or flag: cancelled buyer GSTIN…" with the K-1 wording, and add "tested on generated data only; 0 real files [measured]".
- L31 (CA1): add "[one interview; mechanism unverified: the portal does give a per-record error report, verified SG-F1]".
- L40 (plan step 1): the opener for small firms is "bring last month's rejected file". The generated demo is the fallback. No field note or deck to proprietors.
- L42 (step 3): "run it for them" becomes "sit with them, on their laptop" by default.
- L43 (step 4): the small-firm pitch is not "one place" until Q-SG-23 is answered. Leave out Hindi and duplicates for GST-only firms.
- L48 (step 6): add "asks and replies are logged in the tracker the day they happen".
- Add a missing line: "Price for small firms: not set; the playbook range is not sourced for this segment (D-1)."
