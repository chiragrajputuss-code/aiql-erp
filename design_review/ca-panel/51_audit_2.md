# 51 Assumption audit 2 of 2

Auditor 2. Written 2026-12-16. Scope: 32 assumptions from `01_register.md`: ASM-029, 030, 031, 032, 033, 034, 035, 036, 037, 038, 039, 040, 041, 042, 043, 044, 045, 046, 047, 048, 049, 051, 052, 053, 055, 056, 057, 059, 061, 062, 064, 065.

**Simulation warning.** This panel's CA personas are SIMULATED. Any "a CA wants X" here is a hypothesis for a real interview, never evidence. The only customer evidence is one warm interview (CA1).

**Tags.** [measured] = measured facts given to the panel. [measured-audit] = something this auditor checked in the repo today by reading code or running a local script (method stated). [verified] = web, URL given. [computed] = arithmetic shown. [estimate] = labelled guess. [claim] = quoted from the subject or baseline, not verified.

**Verdicts.** ok | ok-with-conditions | unproven-needs-test | likely-false | false | owner-call.

---

## 0. New facts this audit found (they change several verdicts)

| # | Finding | Tag and method | Affects |
|---|---|---|---|
| A1 | 24 of the 34 planted GSTR-1 problems are listed in the answer key as caught by `gstr1-check (buyer GSTIN status list)`, meaning the CA has to mark cancelled buyers by hand. Only 10 are caught from the file alone. 24/34 = 70.6% | [measured-audit] answer-key.json grouped by `caughtBy`; [computed] | ASM-030, 039, 046, 059 |
| A2 | The planted "same purchase bill entered twice in books" is inside the 18/18. Its `caughtBy` is "books total above 2B, not named bill by bill today". So 17 of the 18 are named and 1 shows only as a total gap | [measured-audit] answer key: 1+3+3+2+7 ITC + 2 Payments = 18 [computed] | ASM-033, ASM-030 |
| A3 | The tokeniser masks names, GSTINs and amounts written with ₹. It does **not** mask bare numbers in JSON fields. A sample investigation digest run through `tokenise()` with the default config left `totalImpactRs` and each `impactRs` in clear text. The investigation summary sends exactly this digest to `api.groq.com` when `GROQ_API_KEY` is set | [measured-audit] local tsx run on a made-up digest; `llm-fn.ts` L11; `llm-summary.ts` L76 | ASM-043, ASM-036 |
| A4 | Data kept past 90 days: `VendorComplianceRecord` (vendor name, GSTIN, period) is built "to outlive" the 90-day table. Finding evidence rows are stored in full (`evidenceJson`, CLAUDE.md principle 6) so they survive the expiry. The privacy page says query logs are kept "indefinitely". No consent checkbox was found in upload components (grep for consent / agree / retain) | [measured-audit] schema.prisma L379-385; vendor-compliance.ts L1-7; privacy/page.tsx L71-72 | ASM-044, ASM-043 |
| A5 | Static scan of the built GSTR-1 checker (`dist/gstr1-check.html` and the Desktop copy): no fetch, XHR, WebSocket, sendBeacon, external script, stylesheet or @import. Only two URLs appear. One is the portal's Search Taxpayer page, opened by `window.open` when the user clicks. The other is the HSN master source, stored as a data string | [measured-audit] grep | ASM-045, ASM-059, ASM-061 |
| A6 | Finding GST-ITC-006 says "expected next period, **not at risk**", sets `impactRs: 0`, `deadline: null`, owner "Finance Manager", and "Do not reject it in IMS". The code never checks the Section 16(4) time limit | [measured-audit] gst-vendor-itc.ts L119-140; grep for 16(4) found nothing | ASM-031 |
| A7 | The public sample report (`sample-report.ts` L208-224) says one invoice is "flagged ITC-ineligible in GSTR-2B (section 17(5) blocked credit...)". Sources say GSTR-2B's "ITC not available" covers only place-of-supply and Section 16(4) cases. 17(5) depends on how the buyer uses the goods, and 2B does not cure the block. A GST CA reading the sample can catch this. CA1 was shown the sample report | [verified] https://cleartax.in/s/faqs-on-invoice-management-system-ims-gst ; https://www.taxmann.com/post/blog/section-175-of-cgst-act-2017-blocked-credits-under-gst ; meeting L5 | ASM-032, 036, 051 |
| A8 | Repo activity after CA1 (22 Nov): the checker prototype (22 Nov), "changes for real data" (29 Nov), the 8-client demo firm with generator, loader and test runners (29 Nov), and the field note (29 Nov). There is 1 meeting note. Scoreboard rows for 6 Dec and 13 Dec are blank. The pipeline tracker has 0 real rows (only the example). Work outside the repo cannot be seen | [measured-audit] git log, file mtimes, CSV | ASM-053, 062, 057 |

---

## 1. midfirm items

### ASM-029: One partner can decide to pay quickly, before 28 Feb
- **Verdict: ok-with-conditions.**
- **Evidence.** In a proprietorship the proprietor decides alone. The playbook says 68,125 of 98,967 ICAI firms are proprietorships [claim playbook L21]. That would be 68.8% [computed 68,125 / 98,967]. The verdict counts any payment, even Rs 500 [claim verdict L22]. A small amount needs no approval process. For multi-partner firms nothing is known.
- **The real blocker is not the decision process.** Three things must exist before anyone can pay: (a) a price (none yet, C-4), (b) a way to collect money and issue an invoice, (c) something the firm has used on real data (0 so far [measured]).
- **What breaks if false.** Payment slips past 28 Feb and the row reads "0 pay".
- **Q-029:** "Software kharidne ka faisla kaun karta hai, aur ₹5,000 tak ka kharcha approve hone mein kitne din lagte hain?"
- **Q-029a (owner):** Can the owner take a UPI payment and issue an invoice today? If not, what is missing?
- **Cheapest check.** Ask Q-029 in each interview (0 extra cost). Set up a payment link and an invoice template: about 1-2 hours [estimate].

### ASM-053: The owner will not drift into building at the cost of interviews
- **Verdict: likely-false (on current evidence).**
- **Evidence.** A8: in the week after the only interview, the repo shows a checker prototype, an 8-client demo practice with 54 planted problems, a loader and two test runners. The same week shows 0 new interviews logged. The 1 Dec target was 5 interviews; the actual was 1 [claim verdict L30, L42]. The 15 Dec "inside the app" milestone was a build milestone. The plan lists three build options with 0 real files (C-3). The owner's session notes (not part of the subject) also record that, in Oct-Nov, building assets took the place of sending messages. The verdict file names building without conversations as the failure mode (rule 2).
- **Caveat.** Some of this build (the demo practice) serves interviews. That is a fair defence for one build, but not for three more.
- **What breaks if false.** The 28 Feb row is decided by payers and monthly users. Neither can come from a build without conversations.
- **Q-053:** Each Sunday the owner writes two numbers side by side: hours spent building and hours spent on CA conversations (live or message).
- **Q-053a:** Owner rule to accept or reject: "no build task starts until 3 more interviews are logged in pain-log.md."
- **Cheapest check.** Fill the scoreboard rows for 6, 13 and 20 Dec now, honestly. 10 minutes [estimate].

### ASM-055: CA1's words ("one tool", "har baar") will hold for other kinds of firm
- **Verdict: unproven-needs-test.**
- **Evidence.** One warm interview, cut short because CA1 was busy [claim meeting L4]. Some outside signs point both ways. Tally's own help pages document the cancelled-GSTIN fix (validate GSTIN, move those invoices to B2C) and the HSN length rules ([verified] https://help.tallysolutions.com/tally-prime/file-gst-returns/gstr-1-gstr-3b-errors-resolutions-tally/). So the failure is common enough for a vendor to write it up. It also has a documented fix inside a tool the firm already pays for. The pain-log itself says "nobody asked for a pre-upload check" [claim pain-log L75].
- **What breaks if false.** The pitch and the build options are tuned to one firm.
- **Q-055:** In the next 3 interviews, ask the hours question without saying "GSTR-1" or "HSN". Does the firm bring up the upload mismatch on its own? (yes / no, and their words)
- **Q-055a:** If they do: "Isme Tally ka 'Validate GSTIN' use kiya? Kya hua?"
- **Cheapest check.** Built into the next interviews. 0 extra cost.

### ASM-062: The GSTR-9 deadline is a useful outreach hook before 31 Dec
- **Verdict: likely-false (now); false after 31 Dec.**
- **Evidence.** The FY 2025-26 due date is still 31 Dec 2026, with no extension notified as of early December ([verified] https://www.taxmann.com/post/blog/gstr-9-due-date ; https://www.taxscan.in/gst/gstr-9-deadline-for-fy-2025-26-falls-year-end-all-you-need-to-know-about-due-date-and-extension). The time limit to claim FY 2025-26 ITC was the earlier of 30 Nov 2026 or the GSTR-9 filing date (same taxmann source). So a Table 8 gap found today can mostly be explained, not recovered. There are 15 days left [computed F5], and these are the firm's busiest days. The tracker has 0 logged replies to this hook (A8). The owner's notes say the hook has been planned since early November.
- **What breaks if false.** December messages get no replies, and the owner reads silence as "no pain".
- **Q-062:** How many messages used the GSTR-9 hook since November, and how many replies came back?
- **Q-062a (for January, when the pain is fresh):** "Is saal GSTR-9 mein sabse zyada time kahan gaya? Table 8 ka difference kitne clients mein aaya?"
- **Cheapest check.** Count from WhatsApp and email. 15 minutes [estimate]. Then switch the hook to "after the deadline, tell me what broke", starting 2 Jan.

### ASM-064: Interviews and real files tested count toward the verdict
- **Verdict: false (as the subject words it).**
- **Evidence.** The verdict rule uses only payers and monthly users. "Use" means running it on real client data at least twice without being asked [claim verdict L15-21]. The scoreboard tracks four columns, but only two decide the row. Rule 5 forbids editing the rule without a dated note.
- **What breaks.** The owner could reach 10 interviews and 5 files tested and still land in "stop building", or read that progress as a partial win.
- **Q-064:** The owner states in writing: interviews and files tested are leading indicators only, and the row is decided by payers and monthly users. Yes or no?
- **Cheapest check.** One line added to the verdict file. 5 minutes.

---

## 2. notices items

### ASM-030: Findings with zero unexplained results on generated data will be correct on real books
- **Verdict: unproven-needs-test.**
- **Evidence.** 34/34 and 18/18 with 0 false flags [measured], but on data written by the same person who wrote the checks. The planted problems follow the owner's own picture of what goes wrong. The test cannot show what the owner did not think of: messy narrations, partial payments, credit notes at old rates [verified F3], reverse charge, imports, B2BA/CDNR amendments, ISD. A1: 70.6% of GSTR-1 catches depend on a hand-marked status list. A2: one of the 18 is a total-only catch. A7: the public sample report has a GST statement that is likely wrong. 0 real files tested [measured]. COMPLETE-IDEA L124 says "works end to end on real files, ~₹1.3L found". That contradicts the 0 (C-9), and that line must not reach a CA.
- **What breaks if false.** One wrong rupee figure shown as fact ends that firm's trust (playbook L29).
- **Q-030:** On the first 5 real client months: of N findings, how many did the CA accept as correct after checking, how many were wrong, and what did the CA find that the tool missed?
- **Q-030a:** "Ek purani file bhejiye jisme aapko pata hai kya galat tha. Main dekhta hoon tool pakadta hai ya nahi." (A known-answer real file, the best test.)
- **Cheapest check.** The playbook's Message 0: one scrubbed real export from any firm, including the owner's own CA. About 3-5 owner hours per client month, plus about 1 hour of a CA's time to tick the findings [estimate].

### ASM-031: The IMS advice is safe, and the firm will not carry the blame if it is wrong
- **Verdict: likely-false (as worded today); ok-with-conditions after a wording change.**
- **Evidence.** A6: the finding says "not at risk", has ₹0 impact and no deadline, and tells the reader to wait "two further periods". Pending IMS records must be acted on within the Section 16(4) limit, and records past that limit are removed from IMS ([verified] https://cleartax.in/s/faqs-on-invoice-management-system-ims-gst). For FY 2025-26 that limit was 30 Nov 2026 ([verified] taxmann URL above). An invoice from late in a financial year can cross the limit inside "two further periods". Two more points: (a) a record the supplier has not uploaded is not in IMS at all, so "do not reject it in IMS" applies only after the supplier files; (b) the finding names a "Finance Manager" as owner, not the CA firm. Responsibility is clear in practice: the CA signs, so the CA carries the blame, and will blame the tool.
- **What breaks if false.** A "not at risk" label on credit that is later lost is the kind of error a CA remembers.
- **Q-031:** "Tool kahe 'pending rakho, supplier late filer hai', aur supplier kabhi file na kare: zimmedari kiski? Aap tool se kya dekhna chahoge: last date, supplier ki history, dono?"
- **Q-031a (owner):** Does any planted or real invoice sit within 3 months of its 16(4) date? Has the label been checked against it?
- **Cheapest check.** Change the wording to "probably filed late; recheck in the [month] 2B; last date to claim: [date]". About 1-2 hours [estimate]. This is a copy change on an existing finding, not a new feature, but it is still the owner's call to make. Then ask Q-031.

### ASM-032: Missing 17(5) blocked credit (0/2) does not undermine an "ITC check" report
- **Verdict: ok-with-conditions.**
- **Evidence.** 0/2 [measured]. 2B does not mark 17(5), and blocked credit must be reversed in 3B Table 4(B) ([verified] https://www.taxmann.com/post/blog/section-175-of-cgst-act-2017-blocked-credits-under-gst). A7: the public sample report already claims something close to a 17(5) catch "from 2B", which is likely wrong. That is worse than saying "not checked".
- **Conditions.** (1) Every client PDF carries a "Not checked in this report: 17(5) blocked credit, ..." line. (2) Fix or remove the sample report's 17(5) wording before it is shown again. (3) Never say "ITC checked" without that scope line.
- **What breaks if false.** In a notice, a report that says "ITC reviewed" but missed blocked credit looks careless, and the firm's name is on it.
- **Q-032:** "17(5) wala blocked credit abhi kaise pakadte ho? Report mein 'ye check nahi hua' likhna kaafi hai, ya iske bina report kaam ki nahi?"
- **Cheapest check.** Read the sample report with a CA (Q-032), and owner text edits. 1-2 hours [estimate].

### ASM-033: Showing a bill entered twice only as a month total difference is acceptable
- **Verdict: likely-false (that it counts as "caught").**
- **Evidence.** A2 answers register Q-033: the item is counted inside 18/18. A purchase bill entered twice means ITC is claimed twice in the books. Rule 88D compares 2B against 3B and sends DRC-01C when 3B claims more ([verified] https://cleartax.in/s/rule-88d-cgst-itc-mismatch-gstr-2b-vs-gstr-3b), so the result is a notice-trigger amount. A total gap with no bill named is exactly the bill-by-bill hunt the product says it removes.
- **What breaks if false.** The accuracy claim is overstated by one item, and the CA still hunts by hand.
- **Q-033:** "Mahine ka total 2B se zyada dikhe par bill ka naam na dikhe: kaam ka hai, ya bekaar?"
- **Q-033a (owner):** From now on, report "17 of 18 named, 1 shown as a total gap".
- **Cheapest check.** Change the wording of the claim: 5 minutes. Ask Q-033: 0 extra.

### ASM-034: Notice reply work can wait
- **Verdict: owner-call.**
- **Evidence.** Field note question A asks about notices, and no answer is logged. System notices DRC-01B (GSTR-1 vs 3B, Rule 88C) and DRC-01C (2B vs 3B, Rule 88D) come from the same mismatches the product already checks ([verified] https://cleartax.in/s/rule-88d-cgst-itc-mismatch-gstr-2b-vs-gstr-3b). So "prevents the auto-notice" may be a pitch angle without building notice-reply features. Since July 2025 the 3B liability is locked to GSTR-1 [verified F1].
- **What breaks if false.** The highest-fee GST work goes to someone else. But building it now breaks "evidence before features", which is why this is an owner-call and not a build item.
- **Q-034:** "GST notice ke reply mein kitna time law mein, kitna purana data dhoondhne mein jaata hai? Pichhle saal DRC-01B ya DRC-01C kitne clients ko aaye?"
- **Cheapest check.** Add Q-034 to the interview script. 0 cost.

### ASM-035: Evidence rows are enough to defend a position in front of an officer
- **Verdict: unproven-needs-test (low priority; do not claim it).**
- **Evidence.** None. Evidence rows are taken from the books and 2B, not from source invoices, contracts or payment proof. The owner has no notice experience. Not load-bearing for the current pitch.
- **What breaks if false.** Only a claim made to a notices CA. Not making the claim removes the risk.
- **Q-035:** "Is evidence ko notice ke reply mein lagaoge? Kya missing hai: invoice copy, payment proof, ledger extract?"
- **Cheapest check.** Ask one notices-heavy CA. 0 cost.

### ASM-036: CAs will see the product as "computed, not generated" even though it also sells LLM-written queries
- **Verdict: likely-false (as a blanket claim).**
- **Evidence.** The playbook's trust answer says "AI never calculates a number and never sees real names or amounts" [claim playbook L142]. That holds for investigations, where `run()` is deterministic. It does not hold for plain-English queries: Layer 3 has an LLM write the SQL that produces the number (CLAUDE.md pipeline). A3: bare amounts do reach the LLM in the investigation summary. A7: the sample report has a GST claim that is likely wrong, which a CA would read as "AI made it up" whether or not AI wrote it.
- **What breaks if false.** The firm puts the product in the "AI tools" bucket and distrusts the numbers.
- **Q-036:** Show one finding and one query answer. Ask "Inme se kis pe bharosa karoge, kis pe nahi? Kyun?"
- **Cheapest check.** Leave queries out of the CA demo, and reword the trust answer to "the checks never use AI" (true). 0-30 minutes [estimate].

### ASM-037: "Run it for them", with a non-CA owner handling client files, fits the firm's confidentiality duties
- **Verdict: likely-false (as an unexamined assumption); ok-with-conditions with written safeguards.**
- **Evidence.** The ICAI Code says a member must not disclose client information to third parties "without proper and specific authority" ([verified] https://www.icai.org/resource/60018code-of-ethics-2020vol2.pdf). The owner is a third party, not the firm's staff. Under the DPDP Act the firm would be the data fiduciary and the owner a processor. Most Rules obligations phase in by 13 May 2027 ([verified] https://www.barandbench.com/view-point/meity-notifies-final-digital-personal-data-protection-rules-2025), so the legal push is coming but not yet in force. A proprietor client's GSTIN contains a personal PAN, so it is personal data [estimate: a reading, not legal advice]. The playbook's opening ask avoided client data for this reason (L36).
- **Conditions.** Offer three modes: (a) the CA runs it on their own laptop, local checker; (b) the owner sits beside the CA and the file stays on the CA's machine; (c) a scrubbed file. Send one page in plain words: an NDA plus "what I keep, for how long, how to delete". A real file only goes to the owner with the firm's written okay.
- **Q-037:** "Client ka data kisi bahar wale ko dikhane se pehle aap kya karte ho: client se permission, NDA, ya sirf naam hata dete ho?"
- **Cheapest check.** Draft a one-page NDA and data note: about 2 hours [estimate]. Ask Q-037: 0.

### ASM-038: CAs send follow-ups to a client's vendors
- **Verdict: unproven-needs-test.**
- **Evidence.** CA1 said they "keep it pending" when a supplier has not filed [claim meeting L11]. Nothing says who chases the supplier. The CA usually advises and the client's accountant or owner calls the supplier [estimate].
- **What breaks if false.** The vendor drafts go unused, or are sent under the wrong name.
- **Q-038:** "Supplier ne file nahi kiya toh supplier ko kaun bolta hai: aap, ya client? Draft kiske naam se jaana chahiye?"
- **Cheapest check.** Ask Q-038. 0 cost.

### ASM-051: The owner, a non-CA, can correctly verify every GST finding before a CA sees it
- **Verdict: likely-false (for "every finding, correctly").**
- **Evidence.** CA1 corrected the owner's "ITC unclaimed" label in the first conversation [claim meeting L37-41]. A7: a likely-wrong GST statement sits in the public sample report. A6: the IMS wording misses the 16(4) limit. The owner can check mechanics well: the row exists in the source, the arithmetic adds up, the invoice matches. The owner cannot reliably check the law and its application.
- **Conditions for ok.** Split verification into two parts. The owner checks the mechanics. A named CA reviewer checks the law, for the first 2 real months.
- **What breaks if false.** Wrong findings reach CAs (trust gone), or verification quietly takes a CA's hours the plan has not budgeted.
- **Q-051:** Can a friendly CA (for example the owner's own CA) review the first 2 real months? How many corrections did they make?
- **Q-051a:** What would that review cost if paid? [estimate: a few thousand rupees for 2-3 hours; ask, do not assume]
- **Cheapest check.** Ask the owner's own CA to read the sample report once and mark anything wrong. 1 hour of their time [estimate].

### ASM-056: Nobody will treat this simulated panel's output as customer evidence
- **Verdict: ok-with-conditions.**
- **Evidence.** The subject says so (L6). History shows one interview became a build the same day (A8). So the risk is turning a hypothesis into a feature, not misreading the label.
- **Condition.** Every item carried from this panel into the plan has a real-interview question attached and stays "hypothesis" until 2 firms say it unprompted.
- **Q-056:** For each panel item the owner adopts: which real firm said it, in their words?
- **Cheapest check.** A "source" column in pain-log.md. 5 minutes.

### ASM-057: Interviews from friends and family give honest signal
- **Verdict: likely-false (for buying signal); ok for workflow facts.**
- **Evidence.** CA1's yes was conditional [claim meeting L52-54]. The promised files had not arrived by 29 Nov [claim scoreboard], and the 7 Dec "real file" milestone was missed [claim C-1]. A promise that is not kept is itself the honest signal. Workflow descriptions (400-500 HSN lines, total mismatch) are more trustworthy than "will use".
- **What breaks if false.** Polite yeses get counted as demand.
- **Q-057:** Of the next 5 interviews, how many are with strangers? Compare their scores (pain-log scale) with the warm ones.
- **Q-057a:** For every "will use", ask for a date and a file. Log whether they arrive.
- **Cheapest check.** A "warm / cold" column already exists in the tracker. 0 cost.

---

## 3. techfirm items

### ASM-039: Paid GST tools do not already validate HSN and buyer GSTIN status before GSTR-1 upload
- **Verdict: unproven-needs-test (for Clear, GSTHero, Gen GST); see ASM-046 for Tally, where it is likely-false.**
- **Evidence.** One search found no page from Clear, GSTHero or Gen GST that shows a cancelled-buyer check before upload ([verified] the search result only; absence is not proof). CA1 says vendors were asked and could not fix it [claim, hearsay, vendors unnamed]. Tally does have the check (ASM-046). A1 matters here: the AcctQAI checker cannot find GSTIN status by itself either. 24/34 of its catches need the CA to mark status by hand. So on the GSTIN half, the checker may be weaker than a tool that looks status up online.
- **What breaks if false.** The lead feature is something the firm already pays for.
- **Q-039:** "Aap GSTR-1 kis software se banate ho? Usme upload se pehle 'buyer GSTIN cancelled' ka warning aata hai?"
- **Cheapest check.** A desk read of each vendor's help pages for "cancelled GSTIN" and "HSN validation" plus one trial account: about 2-3 hours [estimate].

### ASM-040: A bundle wins over best-of-breed even though 2B reconciliation is free or cheap
- **Verdict: unproven-needs-test (leaning likely-false for 2B matching as a reason to pay).**
- **Evidence.** Free options exist: the GST portal's offline matching tool ([verified] https://tutorial.gst.gov.in/downloads/matchingtool.pdf), free Excel utilities from CAs ([verified] https://taxguru.in/goods-and-service-tax/gstr-2b-books-reconciliation-free-excel-based-automation-tool.html), and browser tools. ICAI's AI site shows CAs building their own 2B reconciliation ([verified] https://ai.icai.org/usecases_details.php?id=152). Suvit is now Vyapar TaxOne after an acquisition in Nov 2025 ([verified] https://www.socialsamosa.com/industry-updates/suvit-rebrands-vyapar-taxone-10924728). One third-party page puts its price at ₹7,000 a year for an unlimited plan ([verified, single third-party source] https://www.aiaccountant.com/blog/suvit-pricing). The parts that may differ (late-filer pattern, "in 2B not in books" as a missing expense, duplicate payments) are untested on real data.
- **What breaks if false.** The bundle's middle item is worth ₹0 to the firm, and the price has to stand on the GSTR-1 check and duplicates alone.
- **Q-040:** "2B reconciliation abhi kis tool se karte ho, kitna dete ho, aur usme kya kami hai?"
- **Q-040a:** "Late filer supplier ki history, ya 2B mein hai par books mein nahi: ye aapka tool abhi dikhata hai?"
- **Cheapest check.** Ask Q-040 (0 cost), and run one free tool on the demo practice to compare outputs: about 2 hours [estimate].

### ASM-041: "Everything in one tool" means GSTR-1 check + 2B + report, not filing, 3B, ITR and practice management
- **Verdict: unproven-needs-test (risk of likely-false).**
- **Evidence.** CA1's words were "why pay different different subscriptions" and "everything integrated" [claim meeting L60-65]. "Everything" was not defined. CA1's firm makes the JSON and files it with other software. The tools they would compare against (Gen GST, Clear) also file. AcctQAI never files (owner decision). If "one tool" includes filing, AcctQAI can never be it, and the honest alternative is to sit inside the tool they already use. The verdict rules count a Tally plug-in as a "new direction" (rule 4).
- **What breaks if false.** The "one login" build does not answer the objection.
- **Q-041:** "'Ek tool mein sab' matlab kaunse kaam? Ek list bataiye. Inme se kaunsa abhi alag software mein hota hai?"
- **Q-041a:** "Agar ye check aapke Tally / filing software ke andar hi aa jaye, toh alag login chalega?"
- **Cheapest check.** Ask CA1 by WhatsApp in one message, and ask the next 3 firms. 0 cost.

### ASM-042: Firms will put client books into a hosted app run by a solo non-CA founder
- **Verdict: unproven-needs-test (leaning likely-false in the 74 days).**
- **Evidence.** 0 real files in about 4 weeks since CA1 offered them [measured, claim scoreboard]. The playbook's opening ask avoids client data on purpose (L36). A4 and A3 mean the honest answer to "what do you keep, and where does it go?" is weaker than the current copy. Local-first (ASM-059) is the realistic route.
- **What breaks if false.** The 2B and duplicate checks never see real data. "Firms using monthly" can then only come from the local checker.
- **Q-042:** "Client ka ledger online tool mein daalne se pehle aapko kya dekhna hai: kahan store hota hai, kab delete, kaun dekh sakta hai, kuch bahar jaata hai kya?"
- **Cheapest check.** Ask in every interview (0 cost). Fix A3 and A4 first, so the answer is true.

### ASM-043: Masking before the LLM is complete, and LLM calls abroad are acceptable
- **Verdict: false (masking is incomplete on the investigation path) unless production runs without `GROQ_API_KEY`.**
- **Evidence.** A3: bare impact amounts go out in clear text. The endpoint is `api.groq.com` (llm-fn.ts L11). Groq's docs say customer data is retained in the United States, and zero data retention is a setting the customer must turn on ([verified] https://console.groq.com/docs/your-data). The privacy page says "All data is stored... ap-south-1 (Mumbai)" and the playbook answer says "stored in India". Storage may be in India, but processing calls leave it. Names and GSTINs were masked in the test [measured-audit]. Masking is pattern-based. It caught a supplier name in the test sentence, but it has not been audited against real narrations.
- **What breaks.** A careful firm asks "does anything leave India?" and the honest answer contradicts the copy.
- **Q-043:** Is `GROQ_API_KEY` set in production? If yes, is zero data retention switched on in Groq's settings?
- **Q-043a (to a firm):** "Naam aur GSTIN hata ke, sirf rakam aur sankhya India se bahar ek AI service ko jaaye: chalega?"
- **Cheapest check.** Check the production env: 5 minutes. COMPLETE-IDEA says the report runs with the AI off, so turn the summary LLM off for CA pilots: 5 minutes [estimate]. Zero cost to accuracy, because the summary is the only LLM-written field.

### ASM-044: Keeping uploaded tables 90 days fits "never stored without explicit consent"
- **Verdict: false.**
- **Evidence.** A4: (1) no consent step was found in the upload flow; (2) derived data with vendor names, GSTINs and evidence rows is kept on purpose beyond 90 days; (3) query logs are kept indefinitely. The subject's line "Uploaded tables are deleted after 90 days" is true only of the raw table. This contradicts the owner's fixed rule "never store client files without explicit consent".
- **What breaks.** A trust claim that a tech-forward firm can disprove by asking one question.
- **Q-044:** Before upload, does the app say in plain words what is kept (raw table, findings with evidence rows, vendor filing history, query log), for how long, and how to delete all of it, and ask for a tick?
- **Cheapest check.** Rewrite the privacy section and add one consent tick plus a "delete everything for this client" path. About 3-4 hours [estimate]. This is a fix to a broken promise, not a new feature, but it is the owner's call.

### ASM-045: A tech-forward firm can check that the local checker uploads nothing
- **Verdict: ok-with-conditions.**
- **Evidence.** A5: the static scan is clean. A static scan is not a runtime test, and a CA will not read code.
- **Conditions.** (1) The owner runs the check with the browser network tab open and with wifi off, and logs every request: 15 minutes [estimate]. (2) Give the CA a one-line test they can do themselves: "turn off wifi, open the file, it still works".
- **Q-045:** With wifi off, do all features work, including loading the HSN master? With the network tab open, how many requests appear (expected: 0 until the user clicks the Search Taxpayer link)?
- **Cheapest check.** As above, 15 minutes.

### ASM-046: Tally Prime's own GST features do not already cover these checks for Tally-heavy firms
- **Verdict: likely-false (for buyer GSTIN status); unproven (for the HSN drop).**
- **Evidence.** TallyPrime can validate party GSTINs one by one or in bulk ("Update Party GSTIN/UIN") and reports cancelled, inactive or suspended status ([verified] https://help.tallysolutions.com/tally-prime/gst-master-setup/how-to-validate-gstin-and-hsn-online-in-tallyprime/ ; https://tallysolutions.com/gst/how-to-validate-party-gstin-uin-in-tallyprime/). Its GSTR-1 help tells users to move cancelled-GSTIN invoices to B2C and to keep HSN lengths consistent ([verified] Tally URL under ASM-055). Tally can also validate HSN online using e-invoice or e-way bill credentials (same help page). CA1's firm already reconciles 2B in Tally [claim meeting L9]. CA1's own proposed fix, "catch it at entry in Tally" [claim meeting L29-30], is close to what Tally offers. Still unknown: whether CA1's team uses it, which Tally version, whether TSS is current, and whether it fails on their data.
- **What breaks if false.** For Tally firms the GSTIN half of the lead pain is solved by software they already pay for. The real problem would then be habit, training or a version gap, which is not a software sale.
- **Q-046:** "Tally mein 'Update Party GSTIN' ya 'Validate GSTIN' kabhi chalaya hai? Kya hua? Kaunsa Tally version, TSS chalu hai?"
- **Cheapest check.** One WhatsApp question to CA1 (0 cost). Desk test: 30 minutes on the Tally help pages above.

### ASM-047: Firms will pay a named price
- **Verdict: unproven-needs-test (Rs 25-40k likely-false for Tier-2/3 proprietors without proof of saving).**
- **Evidence.** The baselines disagree: Rs 25-40k per firm [claim playbook] vs Rs 15-30k tiered [claim COMPLETE-IDEA]. Prices of things they already buy:
  - Vyapar TaxOne (ex-Suvit) about ₹7,000 a year [verified, single third-party source, URL in ASM-040].
  - Gen GST cloud plans ₹1,250-2,250 a year ([verified] https://blog.saginfotech.com/gst-cloud-software-annual-subscription-plans). A listing gives ₹5,000 install plus ₹2,000 a year for desktop ([verified] https://www.gartner.com/reviews/product/gen-gst-software).
  - TallyPrime TSS renewal: Silver ₹4,500, Gold ₹13,500 a year plus GST ([verified] https://tallysolutions.com/renew-tss).
  - So Rs 25-40k is 3.6-5.7x Vyapar TaxOne [computed 25,000/7,000 = 3.57; 40,000/7,000 = 5.71] and 1.9-3.0x a Tally Gold renewal [computed 25,000/13,500 = 1.85; 40,000/13,500 = 2.96].
- **What breaks if false.** The 15 Jan ask has nothing to ask for, or names a number that ends the talk.
- **Q-047:** After a real-file run: "Ye kaam aapki team ke liye har mahine ho, toh saal ka kitna theek lagega: 5 hazaar, 15, ya 30?" (log the first number they say)
- **Cheapest check.** The owner picks one launch price and one "founding firm" price before 15 Jan: 1 hour [estimate]. Ask Q-047 in every post-run conversation.

### ASM-048: Firms' current software spend leaves room for one more line item
- **Verdict: unproven-needs-test.**
- **Evidence.** CA1's objection ("why pay different subscriptions") [claim]. Spend was never asked (pain-log L36). The comparables above show the firm's existing GST tools cost a few thousand rupees a year each [verified, ASM-047].
- **What breaks if false.** "One more subscription" wins regardless of value.
- **Q-048:** "Abhi software pe saal ka kitna jaata hai? Kaun kaun se? Kaunsa band kar sakte ho agar ye sab ek jagah ho?"
- **Cheapest check.** Ask Q-048 in every interview. 0 cost.

### ASM-049: Plain-English and Hindi queries help the pitch rather than distract
- **Verdict: likely-false (for the CA demo).**
- **Evidence.** CA1 did not mention queries. The subject's pitch (L43) does not include them. The owner's own commit 2ac7c65 hid off-product screens. Queries weaken "computed, not generated" (ASM-036).
- **What breaks if false.** Not much. Leaving them out costs nothing in a 15-minute demo.
- **Q-049:** After the demo: "Inme se kaunsi cheez kaam ki lagi?" Note whether queries come up without prompting.
- **Cheapest check.** Drop queries from the demo script. 0 cost.

### ASM-052: The owner's cash covers 74 days with no revenue and no paid data
- **Verdict: owner-call.**
- **Evidence.** No numbers are in the subject. GSTIN status needs a manual Search Taxpayer lookup, or Tally's validation for Tally users (ASM-046), or a paid API (deferred). If firms use Tally's lookup, the paid API may never be needed.
- **Q-052:** What are the monthly cash limit and the current monthly AWS bill until 28 Feb?
- **Cheapest check.** Read the AWS bill. 10 minutes.

### ASM-059: The local checker lets a firm test a real file without handing data to the owner
- **Verdict: ok-with-conditions.**
- **Evidence.** A5 supports "no upload". Three gaps: (1) A1: the CA must still mark cancelled buyers by hand, or 70.6% of the planted catches do not happen; (2) an HTML file sent by a stranger over WhatsApp or email looks like a common phishing pattern [estimate], so a careful firm may not open it; (3) the owner sees no result unless the CA reports back, so "firm with real file tested" cannot be counted without a call.
- **Conditions.** The first run happens on a call or in person, on the CA's laptop. Make it clear that the checker can import the firm's own GSTIN status list, for example from Tally's validation export. Agree what the CA will report back (count of lines flagged, count the portal dropped).
- **Q-059:** "Ye file aap khud apne laptop pe chalaoge, ya chahoge main saath baithun? Kaunsa bilkul nahi?"
- **Cheapest check.** Built into the first real-file session. 0 extra.

### ASM-061: The checker can move "inside the app" and still upload nothing
- **Verdict: owner-call.**
- **Evidence.** It is technically possible: the same in-browser code can sit behind a login. "One client list" implies saving results against a client. Saved results are stored data, and with ASM-044 unresolved that would extend a broken promise. The 15 Dec milestone has already passed.
- **What breaks if false.** "One login" and "local, no upload" quietly conflict, and the privacy claim is the one that breaks.
- **Q-061:** The owner decides in writing: inside the app, is anything saved (counts only, flagged lines, nothing)? With what consent? Then test it with the network tab (as in Q-045).
- **Cheapest check.** A written decision: 30 minutes. A network test after any build: 15 minutes.

### ASM-065: Free "run it for them" will not set the firm's expected price at zero
- **Verdict: unproven-needs-test.**
- **Evidence.** The playbook answer already names a future price ("free while I'm shaping it, later ₹25-40k") [claim L139]. That helps only if it is said every time. Separately, the owner's session notes (not part of the subject) mention a founding-partner idea: free use plus a 20-30% referral revenue share to the CA. ICAI rules treat a practising CA accepting commissions or a share of a non-member's profits as possible misconduct; one search found case summaries but nothing specific to software vendors ([verified, general] https://www.taxscan.in/what-constitutes-professional-misconduct-for-icai-members-a-legal-exploration/349351). Check this before offering it. The same pattern caught the old findings guarantee.
- **What breaks if false.** On 15 Jan the money ask meets "it was free".
- **Q-065:** At the first free run, say the future price out loud and log the reaction word for word.
- **Q-065a:** Ask an ICAI-aware CA: "Kya ek software vendor se referral share lena CA ke liye theek hai?" Get the answer before any partner offer.
- **Cheapest check.** A time-boxed free offer, "free till 28 Feb, then ₹X a year", in the same message: 0 cost.

---

## 4. Summary table

LB = load-bearing per the register.

| ASM | In one line | LB | Verdict | Cheapest check | Cost [estimate] |
|---|---|---|---|---|---|
| 029 | One partner decides fast | no | ok-with-conditions | Q-029 + payment link ready | 1-2 h |
| 053 | Owner won't drift into building | yes | likely-false | Fill scoreboard; build-vs-talk hours weekly | 10 min/week |
| 055 | CA1's words hold for other firms | yes | unproven-needs-test | Q-055 unprompted in next 3 interviews | 0 |
| 062 | GSTR-9 hook works before 31 Dec | no | likely-false | Count hook replies; switch to post-deadline hook | 15 min |
| 064 | Interviews/files count toward verdict | no | false | Confirm in writing: only payers and monthly users decide | 5 min |
| 030 | Demo accuracy carries to real books | yes | unproven-needs-test | Known-answer real file, CA ticks findings | 3-5 h owner + 1 h CA |
| 031 | IMS advice is safe | yes | likely-false (as worded) | Reword with 16(4) date; Q-031 | 1-2 h |
| 032 | 17(5) gap doesn't undermine report | no | ok-with-conditions | "Not checked" scope line; fix sample report | 1-2 h |
| 033 | Bill-entered-twice as total is fine | no | likely-false | Report "17 of 18 named"; Q-033 | 5 min |
| 034 | Notice work can wait | no | owner-call | Q-034 incl. DRC-01B/01C counts | 0 |
| 035 | Evidence rows defend before officer | no | unproven-needs-test | Q-035 with one notices CA; don't claim it | 0 |
| 036 | Seen as "computed, not generated" | no | likely-false | Drop queries from demo; reword trust line | 0-30 min |
| 037 | "Run it for them" fits confidentiality | no | likely-false | 3 run modes + 1-page NDA/data note | 2 h |
| 038 | CAs chase vendors | no | unproven-needs-test | Q-038 | 0 |
| 051 | Non-CA owner verifies every finding | yes | likely-false | Split checks: owner does mechanics, CA reviewer does law | 1 h CA |
| 056 | Panel not used as evidence | no | ok-with-conditions | Source column in pain-log | 5 min |
| 057 | Warm interviews give honest signal | no | likely-false (buying) | Date + file for every "will use"; warm/cold compare | 0 |
| 039 | Paid tools lack the pre-upload check | yes | unproven-needs-test | Vendor help-page desk read + Q-039 | 2-3 h |
| 040 | Bundle beats free 2B tools | yes | unproven-needs-test | Q-040; run one free tool on demo data | 2 h |
| 041 | "One tool" excludes filing | yes | unproven-needs-test | Q-041 to CA1 by WhatsApp | 0 |
| 042 | Firms upload books to hosted app | yes | unproven-needs-test | Q-042 after fixing 043/044 | 0 |
| 043 | Masking complete; abroad acceptable | no | false | Check prod GROQ key; switch summary LLM off for pilots | 10 min |
| 044 | 90-day retention fits consent rule | no | false | Consent tick + honest retention text + delete-all | 3-4 h |
| 045 | Firm can verify checker uploads nothing | no | ok-with-conditions | Network tab + wifi-off test | 15 min |
| 046 | Tally doesn't already cover it | yes | likely-false (GSTIN) | Q-046 to CA1; Tally help read | 30 min |
| 047 | Firms pay a named price | yes | unproven-needs-test | Pick price before 15 Jan; Q-047 after real run | 1 h |
| 048 | Spend leaves room | yes | unproven-needs-test | Q-048 every interview | 0 |
| 049 | Queries help the pitch | no | likely-false | Drop from demo | 0 |
| 052 | Cash covers 74 days | no | owner-call | Read AWS bill, write limit | 10 min |
| 059 | Local checker unblocks real-file test | no | ok-with-conditions | First run on a call; status-list import | 0 |
| 061 | "Inside app" and "no upload" both hold | yes | owner-call | Written decision on what is saved | 30 min |
| 065 | Free won't anchor price at zero | yes | unproven-needs-test | Say price at first run; check referral-share rule | 0 |

**Counts** [computed]: ok 0; ok-with-conditions 5 (029, 032, 045, 056, 059); unproven-needs-test 11 (030, 035, 038, 039, 040, 041, 042, 047, 048, 055, 065); likely-false 10 (031, 033, 036, 037, 046, 049, 051, 053, 057, 062); false 3 (043, 044, 064); owner-call 3 (034, 052, 061). Total 5+11+10+3+3 = 32.

**Top five for the owner, in order:**
1. **ASM-046 / 039.** Tally can already look up cancelled buyer GSTINs in bulk, while the checker needs that status typed in by hand (A1). Ask CA1 one WhatsApp question before any more GSTR-1 work.
2. **ASM-044 / 043.** Two trust claims ("deleted after 90 days", "amounts masked") are false in the code today. Fix the wording, or switch the LLM off, before asking any firm for a real file.
3. **ASM-031 / 032 / 051.** The product shows a CA two GST statements that are likely wrong (A6, A7). Get a CA to read the sample report and the IMS wording once.
4. **ASM-053 / 064.** Interviews do not move the verdict row, and recent hours went into building. The next unit of progress is a firm running a real file, not a feature.
5. **ASM-047 / 065.** Name a price before 15 Jan, and say it at every free run.
