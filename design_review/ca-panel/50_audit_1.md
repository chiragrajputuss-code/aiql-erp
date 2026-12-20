# 50 Audit 1: assumptions ASM-001 to 028 (smallgst + midfirm) plus 050, 054, 058, 060, 063

Auditor 1 of 2. Written 2026-12-16. Reads: `00_subject.md`, `01_register.md`, the baseline files, and a few repo files (checked, not changed).

**Simulation warning.** Nothing here is customer evidence. Where this file says a firm "would" do something, that is a hypothesis to test in a real interview. The only customer evidence is one interview (CA1), which is one signal, not proof.

**Tags.** [measured] = measured facts given to the panel. [verified] = checked on the web, URL given. [repo] = read in this repo today. [computed] = arithmetic shown. [estimate] = a labelled guess. [claim] = from the subject or baseline, not verified.

**Verdicts.** ok | ok-with-conditions | unproven-needs-test | likely-false | false | owner-call.

---

## 0. Six things this audit found that change several verdicts

| # | Finding | Evidence | Assumptions hit |
|---|---|---|---|
| A1 | **The portal does give a per-invoice error list.** When a GSTR-1 JSON upload has bad records, the status shows "Processed with Error" and an error report (a JSON file, opened in the offline tool) lists each failed invoice with its error code. Sovos says an invoice with an error "is not considered" when the return is saved. So the invoices are left out, but they are named. CA1's "no list of what was dropped" is either a workflow habit (the team does not open the report) or a misunderstanding. | [verified] https://cleartax.in/s/gstr-1-json-errors-resolutions ; https://help.tallysolutions.com/gstr-processed-with-error/ ; https://sovos.com/in/wiki/knowledge-base/gstr-1-and-gstr-1a-troubleshooting/ . The owner's own baseline says the same thing: "the portal gives a per-record error report, but it arrives 20 minutes after upload" (pain-log L73-75) [claim]. The checker code already has a `portalErrors` matcher (`tools/gstr1-check/core.js` L168, L260) [repo] | ASM-002, 003, 004, 005, 010, 063 |
| A2 | **The likely source of "totals do not match".** Since the May 2025 tax period, Table 12 (HSN summary) is split into B2B and B2C and checked against the invoice tables. Most sources say the check runs in **warning mode**: it warns, it does not block filing. When invoices fail and are left out but the HSN summary still holds them, the totals stop matching. That fits CA1's description. | [verified] https://taxguru.in/goods-and-service-tax/gstn-implements-phase-iii-table-12-gstr-1-1a-april-2025.html ; https://www.caclubindia.com/articles/hsn-summary-error-while-filing-may-2025-gstr1-53644.asp (one source, taxone.vyapar.com, says it blocks; this is not confirmed) | ASM-002, 004, 010 |
| A3 | **TallyPrime already checks buyer GSTIN status in bulk, from inside GSTR-1.** GSTR-1 > F6 "Validate Party GSTIN/UIN" fetches status (active, cancelled and so on) for the parties in the return period. It needs e-invoice or e-way bill login set up in Tally. Tally's own fix for a cancelled buyer is "move those transactions to B2C". A separate Tally page covers HSN validation online. | [verified] https://help.tallysolutions.com/tally-prime/gst-master-setup/how-to-validate-gstin-and-hsn-online-in-tallyprime/ ; https://help.tallysolutions.com/gstin-inactive-or-cancelled/ | ASM-007, 009, and for auditor 2: ASM-039, 046 |
| A4 | **34/34 is a test of agreement with itself.** The same person wrote the planted problems, the answer key and the checker's rules, all from one model of portal behaviour (CA1's account). The test shows the code matches the owner's spec. It does not show the spec matches the portal. | `demo-firm/README.md` L49-50, L76-78 [claim]; checker comment "silently ignores lines with an invalid HSN" (`core.js` L4) [repo] | ASM-005, 058 |
| A5 | **The local checker leaves no trace, so "used monthly without being asked" cannot be observed for it.** The verdict counts "use" as a real-data run, twice, unprompted (verdict L21). A page that uploads nothing sends the owner no signal. For the checker, use can only be self-reported or shown (for example a screenshot of the result). | verdict L21 [claim]; subject L12 [claim] | ASM-016, 028, and the 28 Feb score |
| A6 | **At small-firm staff costs, saved hours alone cannot pay the proposed price 20 times over.** Junior cost Rs 12,000-20,000 a month [estimate] over 208 working hours (26 days x 8 h) is Rs 58-96 an hour [computed: 12,000/208 = 57.7; 20,000/208 = 96.2]. Saving 1 hour per client per month on 20 trading clients is 240 h a year [computed: 20 x 1 x 12], worth Rs 13,920-23,040 a year [computed: 240 x 58; 240 x 96]. The playbook price is Rs 25,000-40,000 a year [claim playbook L22]. The pain-log rule wants the saving at about 20x the price (pain-log L50-52); at Rs 25,000 that is Rs 5 lakh, or about 5,200-8,600 staff hours a year [computed: 500,000/96 = 5,208; 500,000/58 = 8,621]. | arithmetic above | ASM-010, 018, 020. The value has to come from more clients x fee, from avoided interest and notices, or from the partner's own time, not from junior wages |

Two more drifts, not in the register's section C:
- **D-a.** The field note, which went out to an outside reader, says "The firm is full, nobody has measured what it is full of" (field-note-01 L67). The pain log says CA1's ceiling was "Not asked yet" (pain-log L68). A hypothesis went out in print as if it were a finding. This bears on ASM-018 and ASM-020.
- **D-b.** The demo practice is made of larger clients than a Tier-2 proprietor firm's book. Turnovers sorted: 3.2, 4.1, 6.4, 7.3, 9.1, 14.2, 22.5, 31.0 Cr; median 8.2 Cr [computed: (7.3 + 9.1)/2]. 6 of 8 are above the Rs 5 Cr QRMP limit [computed from README L28-35 [claim]]. This bears on ASM-058 and ASM-060.

---

## 1. smallgst: small GST-heavy proprietor firm, Tier-2

### ASM-001: The GSTR-1 total-mismatch problem is common across many GST-heavy firms, not just CA1's trading clients
**Verdict: unproven-needs-test.** Load-bearing.
- Evidence: one firm (CA1), "har baar" [claim]. Vendor help pages carry long error-resolution lists for GSTR-1 uploads (A1, A2), so upload errors in general happen to many filers [verified, see A1 URLs]. That does not show the *mismatch hunt* is common, or that it is common enough to pay for.
- If false: the lead item in "one client's whole month in one place" has nothing behind it, and the checker becomes a demo prop.
- **Q-001:** "Pichhle 3 mahine mein kitni baar GSTR-1 upload ke baad 'Processed with Error' ya total mismatch aaya? Kis client mein? Kitne clients mein kabhi nahi aaya?" Ask it *before* naming GSTR-1 (see Q-055).
- Cheapest check: ask the next 3 firms, opening with "walk me through one client's month", and count how many raise the GSTR-1 upload on their own. Cost: 0 rupees, inside interviews already planned [estimate].

### ASM-002: The portal silently drops bad lines and bills and shows only a total mismatch, with no usable list
**Verdict: likely-false as stated.** Load-bearing.
- Evidence: the portal marks the upload "Processed with Error" and gives a per-invoice error report (A1) [verified]. The owner's pain log already says so [claim]. What may well be true: the error report is slow ("20 minutes" [claim]), sits in a JSON file you must open in the offline tool [verified, ClearTax URL], and the Table 12 totals warning (A2) is what the team actually sees first.
- If false (as it appears): the checker does not reveal hidden bills. It saves an upload, wait, download, open, fix, re-upload cycle. That is a real saving but a smaller one, and the pitch must say so. A CA who knows the error report exists will hear "the portal gives no list" as a sign the vendor does not know the portal.
- **Q-002:** "Last time totals match nahi hue, portal ne kya dikhaya? 'Processed with Error' aaya tha? Error report download kiya tha? Mujhe woh screen dikha sakte ho?"
- Cheapest check: get one real error report (CA1 promised a rejected JSON and error zip on 22 Nov [claim], still open). Cost: one follow-up message [estimate].
- Pitch fix now (zero cost): stop saying "no list". Say "know before upload, upload once".

### ASM-003: Teams do not use the portal's per-record error report or the offline tool's validation, or these do not help
**Verdict: unproven-needs-test.** Load-bearing. Now the main GSTR-1 assumption, given A1.
- Evidence: the report needs a download, then opening in the offline tool [verified, https://cleartax.in/s/gstr-1-json-errors-resolutions]. That friction makes non-use believable. Tally's guide tells users to "make a note of the invoice number displayed in error report" [verified, https://help.tallysolutions.com/tally-prime/file-gst-returns/gstr-1-gstr-3b-errors-resolutions-tally/], which shows the report is the standard route. No firm has been asked.
- If false: if teams do use the report, the checker competes with a free government feature, and wins only on time (minutes before upload against about 20 minutes after [claim]).
- **Q-003:** "Upload ke baad error report download karte ho? Usme bill number aata hai? Phir bhi bill-by-bill kyun dhoondhna padta hai?"
- Cheapest check: ask; or watch one junior handle one real upload around the 11th. Cost: 1 interview question, or 30 minutes of observing [estimate].

### ASM-004: The 2025 HSN dropdown and validation changes have not already removed the wrong-HSN failure for JSON or offline-tool uploads
**Verdict: ok-with-conditions.** Load-bearing.
- Evidence: wrong HSN still fails. The portal checks HSN length against turnover (4 digits up to Rs 5 Cr, 6 above), and error code RET191350 reads "HSN length is not valid for the AATO" [verified, https://www.taxaj.com/learn/gst-portal-error-codes-meaning-and-fix/ and the SAP KB note in the same results, https://userapps.support.sap.com/sap/support/knowledge/en/3692338]. The dropdown applies to manual entry on the portal [verified, https://www.taxmann.com/post/blog/gstn-issued-new-advisory-on-table-12-of-gstr-1-or-gstr-1a-manual-entry-of-hsn-will-not-be-allowed/]. So the failure is not gone, but it is now **named** by the portal (A1), and Table 12 mismatches are mostly a warning (A2).
- Condition: the pain is "an extra round trip", not "invisible lines". If the Table 12 check only warns, some firms will file with the warning showing, and their pain is closer to nil.
- If false: half the GSTR-1 pitch (HSN) goes away; only the cancelled-GSTIN half is left, and Tally covers that one (A3).
- **Q-004:** "HSN galat hone par portal file rok deta hai, ya sirf warning deta hai aur aap file kar dete ho?"
- Cheapest check: on the owner's own GSTIN or a willing CA's test return, save a JSON with one bad HSN in draft and record exactly what the portal shows. Cost: 1-2 hours, no money [estimate]. Never file. Save only.

### ASM-005: The checker's 34/34 on generated data carries over to the portal's real behaviour on real files
**Verdict: unproven-needs-test.** Load-bearing.
- Evidence: 34/34, 0 false flags [measured], but on data built from the same model as the rules (A4). 0 real files [measured]. The 7 Dec milestone, "proven on CA1's real file", was missed (verdict L31) [claim].
- If false: one false flag or one miss on a CA's first real file ends trust (playbook L29).
- **Q-005:** On the first real rejected file: how many of the invoices in the portal's error report did the checker name in advance? How many did it flag that the portal accepted?
- Cheapest check: CA1's rejected JSON plus error report, fed into the existing `portalErrors` matcher [repo]. Cost: about 1 hour of the owner's time once the file arrives [estimate]. The real cost is getting the file.

### ASM-006: Real Tally XML, Excel and JSON exports from Tier-2 firms parse without hand fixing
**Verdict: unproven-needs-test.** Load-bearing.
- Evidence: Tally XML is marked beta [claim subject L12]. 0 real files [measured]. The playbook's "send me your worst export" ask (Message 0) needs no client data, but there is no record of it being sent [claim, scoreboard blank].
- If false: the CA's first try fails at file load, before any finding is shown.
- **Q-006:** "Aap GSTR-1 ke liye file kahan se banate ho: Tally se JSON, Excel template, ya offline tool? Ek purani file (naam hata kar) bhej sakte ho?"
- Cheapest check: collect 3 real exports (scrubbed is fine). Log how many load with no hand change. Cost: 3 messages and 1-2 hours [estimate].

### ASM-007: Firms will mark cancelled buyer GSTINs by hand (from Search Taxpayer), because the checker cannot learn the status itself
**Verdict: likely-false.** Load-bearing.
- Evidence: the checker needs the CA to mark cancelled GSTINs (`core.js` L164: "marked by the CA") [repo]; README L69-71 [claim]. TallyPrime already pulls GSTIN status in bulk from inside the GSTR-1 report (A3) [verified]. A firm that has that set up will not type statuses into a second tool. A firm that does not have it set up will not look up 100 buyers by hand on Search Taxpayer to feed the checker either [estimate].
- If false (as it appears): the checker gives little on CA1's pain #2 (cancelled buyer GSTIN) unless status comes in automatically. That needs a paid GSTIN API or a GSP (ASM-052, auditor 2), which the owner's cash rules out, or reading Tally's own validated status from the export.
- **Q-007:** "Buyer ka GSTIN cancelled hai ya nahi, ye kaise pata karte ho? Tally mein GSTR-1 > F6 'Validate Party GSTIN' use kiya hai? Kaam karta hai?"
- Cheapest check: ask CA1 which Tally version they use and whether F6 works for them (meeting follow-up L48, still open). Cost: 1 message [estimate]. Desk check: does a TallyPrime XML export carry the validated status field? 1 hour [estimate].

### ASM-008: Demo data on 5% and 18% only is close enough to real files that carry 40%, 3%, 12%, nil-rated and old-rate credit notes
**Verdict: unproven-needs-test.** Not load-bearing.
- Evidence: other rates exist after 22 Sep 2025 [verified, register F3]. The demo uses 5/18 [claim README L17]. Credit notes for pre-22-Sep sales carry old rates (12%, 28%) for months afterwards [estimate].
- If false: false flags on rate-related checks in real files; old-rate credit notes look like errors.
- **Q-008:** "Aapke trading clients ke GSTR-1 mein kaun kaun se rate aate hain? 22 September se pehle ke bills ke credit note abhi bhi aa rahe hain?"
- Cheapest check: run the checker on one real month that has an old-rate credit note. Cost: comes with ASM-005 [estimate].

### ASM-009: Firms want the fix at upload time, not at entry time in Tally (which is what CA1 proposed)
**Verdict: unproven-needs-test, leaning likely-false for TallyPrime firms.** Load-bearing.
- Evidence: CA1 proposed entry-time checking (meeting L29-30) [claim]. Tally offers online GSTIN and HSN validation in masters (A3) [verified]. So the entry-time fix CA1 asked for may already exist, and CA1 may not be using it.
- If false: the right product is a Tally-side check or training ("turn on F6"). The verdict rules count a Tally plug-in as a new direction (verdict L62). Or the gap is in Busy, Marg and Excel users, who are not CA1.
- **Q-009:** "Galat HSN ya GSTIN kab pakadna chahoge: Tally mein entry ke time, ya upload se pehle? Tally ka GSTIN/HSN validation on hai?"
- Cheapest check: ask CA1 and the next 3 firms which accounting software each client uses, and whether its validation is on. Cost: 1 question per interview [estimate].

### ASM-010: The minutes lost on each GSTR-1 mismatch are big enough to pay to save
**Verdict: unproven-needs-test.** Load-bearing.
- Evidence: no minutes have been recorded for this step (register CL-18). By A6, even 1 hour per client per month on 20 clients is Rs 13,920-23,040 a year in junior time [computed], below the Rs 25,000-40,000 price [claim]. Given A1 and A2, the saving per upload is likely one round trip, not a long hunt [estimate].
- If false: "happens every time" with 15 minutes lost is a nuisance, not a purchase.
- **Q-010:** "Last mismatch theek karne mein kitne minute lage? Kisne kiya: junior, senior ya aap khud? Us din aur kya ruka?" (The partner's minutes on the 10th-11th are worth far more than a junior's.)
- Cheapest check: ask for minutes on the last real case. Better: with permission, time one upload on the next 11th. Cost: 30 minutes [estimate].

### ASM-011: Checking hours, not entry from paper bills, are where a small firm's capacity goes
**Verdict: unproven-needs-test.** Load-bearing.
- Evidence: CA1's first sentence was about paper bills and hand entry into Tally (meeting L8) [claim]. No minutes split. The only data point mentions entry first.
- If false: the hours interview points at data entry (OCR, not built). Under "evidence before features" there is nothing to sell, and OCR is a crowded field [estimate].
- **Q-011:** "Ek client ke mahine ke kaam mein: bill entry kitne ghante, checking aur reconciliation kitne ghante, portal pe upload kitne ghante?"
- Cheapest check: put this split in every interview. Cost: 0 [estimate].

### ASM-012: English screens plus Hindi queries are enough for Hindi and Gujarati speaking teams
**Verdict: unproven-needs-test.** Not load-bearing.
- Evidence: no Gujarati in the product (register CL-45). The demo firm is in Gujarat [claim README L3]. Juniors in Tier-2 firms do use English-screen tools daily (Tally, the GST portal) [estimate], so the screens may be fine. The client report's language is the open part.
- If false: Gujarati firms see the tool as not made for them; reports need rewriting before they reach the client.
- **Q-012:** "Team ke juniors software kis bhasha mein chalate hain? Client ko report kis bhasha mein bhejte ho: English, Hindi, Gujarati?"
- Cheapest check: ask. Cost: 0 [estimate].

### ASM-013: Proprietor CAs will give 20 minutes plus a 15-minute demo, outside filing peaks
**Verdict: unproven-needs-test.** Load-bearing.
- Evidence: CA1's call "ended because he was busy" (meeting L4) [claim]. December is close to the worst month: GSTR-9/9C due 31 Dec [verified, https://www.caclubindia.com/articles/gstr9-due-date-for-fy-202526-latest-update-56584.asp], GSTR-1 on the 11th and GSTR-3B around the 20th [claim context]. The quieter windows are roughly the 1st-8th and the 21st-end of each month, outside December's last fortnight [estimate].
- If false: interviews slip, and every later count on the scoreboard slips with them.
- **Q-013:** Track the next 10 asks: how many give a slot within 7 days, and which dates they refuse.
- Cheapest check: offer two fixed 20-minute slots in the window from 2 to 8 Jan 2027. Cost: 0 [estimate].

### ASM-014: Warm intros will keep producing interviews fast enough
**Verdict: likely-false at the current pace.** Load-bearing.
- Evidence: 1 interview by 16 Dec against a target of 5 by 1 Dec [claim]. No second interview in the 24 days since 22 Nov [computed: 8 days left in Nov + 16 in Dec = 24; scoreboard rows after 29 Nov are blank]. The two warm calls planned for the week of 23 Nov show no entries (pain-log L69-70) [claim]. Needed: 9 more in 74 days, 0.85 a week [computed, register F4]. The 31 Dec milestone of 10 interviews needs 9 in 15 days [computed], about 4.2 a week [computed: 9/(15/7)]. The playbook's own funnel needs about 50 reached for about 30 conversations (COMPLETE-IDEA L106) [claim]. Warm intros alone have not delivered that volume.
- If false: the four verdict counts all stay near zero, because every one of them starts with an interview.
- **Q-014:** "Between 22 Nov and 16 Dec, how many CA asks went out, and how many replied?" (The owner answers from the tracker.)
- Cheapest check: count sent asks today; then run 5 asks a day for 10 working days and count replies. Cost: about 6 hours over 2 weeks [estimate: 35 min a day x 10].

### ASM-015: Firms will let a non-CA outsider "run it for them" on a client's month
**Verdict: unproven-needs-test.** Load-bearing.
- Evidence: the playbook's onboarding has the owner run the first files (playbook L124-131) [claim]. No firm has sent a client file yet [measured: 0 real files]. CA1 promised files on 22 Nov and has not sent them [claim scoreboard]. That is weak evidence against.
- If false: the real-file step depends on the local checker (no hand-over), and the app's 2B and duplicate checks never see real data.
- **Q-015:** "Teen tareeke hain: (1) aap khud apne laptop pe chalao, (2) main aapke office mein aapke laptop pe saath baithun, (3) aap file bhejo, naam hata kar. Kaunsa theek lagega? Kaunsa bilkul nahi?"
- Cheapest check: offer all three in the next 3 interviews and log the pick. Cost: 0 [estimate].

### ASM-016: Once shown, a firm will run the local checker by itself every month
**Verdict: unproven-needs-test, and as written it cannot be measured (A5).** Load-bearing.
- Evidence: none. COMPLETE-IDEA names "not sticky, month-end tool" as a risk (§11.4) [claim]. The checker is a file on the desktop, outside the app [claim]. Use leaves no trace (A5).
- If false: "firms using monthly" stays at zero even after good demos. And if it is true, the owner still cannot count it without the firm reporting it.
- **Q-016:** After the first run: does the firm run it again before the next 11th without a reminder? Agree in advance how they will show it (for example a WhatsApp screenshot of the summary). The owner decides in writing whether a self-report counts as "use" for the verdict.
- Cheapest check: ask each tester for a screenshot after each 11th. Cost: 1 message a month per firm [estimate].

### ASM-050: The owner has enough weekly hours for 9 interviews, hand-run months, verification, the in-app build and outreach in 74 days
**Verdict: owner-call (no numbers exist; the arithmetic is tight).** Load-bearing.
- Evidence: no written hours budget. A rough load before any building: outreach at the playbook's 35 min a day [claim playbook L153] = 4.1 h a week [computed: 35 x 7 / 60], 43 h over 10.6 weeks [computed]; 9 interviews x about 2 h with prep and notes [estimate] = 18 h [computed]; hand-run months, 3 firms x 2 months x 4-8 h [estimate] = 24-48 h [computed]. Total 85-109 h, about 8-10 h a week [computed: 43 + 18 + 24 = 85; 43 + 18 + 48 = 109; /10.6 = 8.0-10.3]. Any in-app build comes on top of that. The owner's own notes name idea-hopping and building-instead-of-talking as the main risk (COMPLETE-IDEA §11.5) [claim].
- If false: something drops, and history says outreach drops first.
- **Q-050:** "How many hours a week, honestly, until 28 Feb? After that list, how many are left for building?"
- Cheapest check: write the weekly hours on the scoreboard as a new column. Cost: 5 minutes a week [estimate].

### ASM-054: The Hindi hours deck and the field note help get interviews, and are not a substitute for sending asks
**Verdict: unproven-needs-test.** Not load-bearing.
- Evidence: the field note is written to an outside reader who runs a public channel (it cites their video title; field-note-01 L73, L77) [repo]. It is an outreach asset for a go-between, not a direct ask to a firm. No reply counts are recorded. The owner's November plan already said "no more assets" [claim, owner notes]. The field note also states an unasked hypothesis as a finding (drift D-a).
- If false: more assets, the same interview count.
- **Q-054:** "Of the replies so far, how many came after the field note or deck was sent, and how many after a plain message?"
- Cheapest check: tag every ask in the tracker with "plain / field note / deck" for 2 weeks. Cost: 0 [estimate]. Fix D-a before the note goes to anyone else: change "The firm is full" to a question.

### ASM-058: A generated practice (Gujarat-based, made-up clients) is realistic enough that a CA trusts the demo
**Verdict: unproven-needs-test.** Not load-bearing.
- Evidence: in its favour, 29 of 56 client-months are clean [claim README L37-38], which looks like real life, and the README's honesty rule says to call the data generated. Against: a median client turnover of 8.2 Cr, 6 of 8 above 5 Cr (D-b) [computed], which is larger than a typical Tier-2 proprietor's book [estimate]. The problems are planted from one person's model (A4).
- If false: the CA spots something unreal and discounts the whole tool.
- **Q-058:** After the demo: "Isme kya nakli laga? Aapke clients isse bade hain ya chhote?"
- Cheapest check: ask it at the end of each demo. Cost: 0 [estimate].

### ASM-060: Enough clients file monthly (small clients may be on QRMP)
**Verdict: unproven-needs-test. The register marks this "not load-bearing"; this audit says it is load-bearing,** because the verdict counts "monthly" use.
- Evidence: QRMP is open to taxpayers with aggregate turnover up to Rs 5 Cr in the current and preceding year [verified, https://tutorial.gst.gov.in/userguide/returns/FAQs_change_profile.htm]. QRMP filers file GSTR-1 quarterly and may use IFF in the first two months of a quarter for B2B invoices [verified, https://www.zoho.com/in/books/gst/quarterly-return-monthly-payment-qrmp-scheme.html]. A Tier-2 proprietor's GST book is probably mostly under Rs 5 Cr [estimate]. The demo is mostly above it (D-b). IFF still produces a B2B JSON, so the checker could still run monthly for IFF users [estimate].
- If false: a small firm's real use comes once a quarter for most clients, and "firms using monthly" cannot reach 5 by 28 Feb even with keen firms.
- **Q-060:** "Aapke GST clients mein kitne monthly, kitne QRMP (quarterly)? QRMP walon mein kitne IFF use karte hain?"
- Cheapest check: ask. Cost: 0 [estimate]. The owner may also define "monthly use" as "at every filing the client has".

### ASM-063: Because of the 3B lock, a dropped GSTR-1 line costs more; GSTR-1A as a correction route does not remove the pain
**Verdict: unproven-needs-test, and partly weakened.**
- Evidence: the 3B lock is real [verified, register F1]. GSTR-1A lets the taxpayer add or amend a same-period record after filing GSTR-1 and before filing GSTR-3B [verified, https://tutorial.gst.gov.in/userguide/returns/FAQs_Creation_of_Outward_Supplies_Return_in_GSTR-1A.htm]. So an invoice left out on upload can be added before 3B. Sources disagree on whether the recipient GSTIN can be changed in 1A [verified as conflicting, https://razorpay.com/learn/gstr-1a/ vs https://cleartax.in/s/gstr-1a]. With A1 (the error report names the invoice) plus 1A, the money risk looks small. The pain is minutes and stress around the 11th.
- If false: the pitch cannot lean on "money lost"; it leans on time and on the CA looking prepared.
- **Q-063:** "Upload ke baad bill reh jaaye toh GSTR-1A mein daalte ho, ya GSTR-1 dobara upload karte ho? 1A kabhi use kiya hai?"
- Cheapest check: ask. Cost: 0 [estimate].

---

## 2. midfirm: mid-size multi-partner firm (audit + GST + ITR)

### ASM-017: GSTR-9 Table 8 is a wide, paid-for pain, and a build can be useful this season
**Verdict: likely-false for this season; unproven for FY 2026-27.** Load-bearing.
- Evidence: 15 days to the 31 Dec 2026 due date [computed, register F5]; the due date is confirmed by several sources [verified, https://www.caclubindia.com/articles/gstr9-due-date-for-fy-202526-latest-update-56584.asp ; https://www.taxmann.com/post/blog/gstr-9-gstr-9c-fy-2025-26]. Table 8 (8A-8K) is "mandatory, where applicable" for FY 2025-26 [verified, https://www.taxscan.in/gst/gstr-9-gstr-9c-mandatory-vs-optional-know-the-latest-gst-changes-for-fy-2025-26], so the work is real. One source says the ITC time limit was 30 Nov 2026 [verified, weak, via https://calcguru.in/?p=11756], so by now the work is reporting, not rescue. The only evidence of pain is CA1's 30-60 minutes per client [claim]. A build, test and verification in 15 days, with 0 real files, breaks verdict rule 1 (verdict L59). The next use would be the FY 2026-27 return, due around Dec 2027 [estimate, by pattern].
- If false: the build earns nothing before the 28 Feb verdict and takes hours from interviews (ASM-050).
- **Q-017:** "Is saal GSTR-9 kitne clients ka hai, kitne ho gaye? Table 8 ka difference kaise nikaalte ho, kis tool se? Agle saal ke liye kya chahiye?" Ask it in January, after the rush, as research for next year.
- Cheapest check: ask the next 5 firms; build only if 2 or more score it 12+/15 (pain-log L62). Cost: 0 [estimate].

### ASM-018: Saved checking minutes turn into capacity a firm values
**Verdict: unproven-needs-test.** Load-bearing. This is the thesis of the whole 90 days (verdict L5-9).
- Evidence: no firm has been asked (pain-log "Not asked yet") [claim]. The field note prints the hypothesis as fact (D-a). A6 shows junior-wage savings cannot pay the price 20x over [computed]. So capacity has to turn into more clients x fee, or into partner time, for the thesis to hold.
- If false: firms say "nice" and keep the same staff, clients and fees. There is no money to share.
- **Q-018:** "Agar team ka 40% time bach jaaye, kahan lagaoge: naye clients, zyada fee, advisory, ya ghar jaldi?" Then: "Pichhle saal kisi client ko mana kiya tha? Kyun?"
- Cheapest check: ask both questions in every interview (they are already in the pain-log guide, unasked). Cost: 0 [estimate].

### ASM-019: Firms can and will give honest per-step minutes in an interview
**Verdict: unproven-needs-test.** Load-bearing.
- Evidence: CA1 gave one range (Table 8, 30-60 min) and one frequency ("har baar"), but no minutes for the GSTR-1 step (register CL-18) [claim]. People's own time estimates for routine work are usually rough [estimate]. "Usually" answers are weaker than "last time" answers [estimate].
- If false: the pitch maths in pain-log L46-48 rest on guesses.
- **Q-019:** "Last client ka last GSTR-1: kis din, kitne baje shuru, kitne baje upload hua?" Ask a second person in the firm the same question where possible.
- Cheapest check: ask about one dated, specific event, and cross-check once by watching. Cost: 0 to 30 minutes per firm [estimate].

### ASM-020: The client ceiling is set by checking hours, not by hiring, turnover, client acquisition or fee pressure
**Verdict: unproven-needs-test.** Load-bearing.
- Evidence: not asked of CA1 [claim pain-log L68]. Web sources, mostly vendor blogs, describe a staff shortage and junior attrition in Indian CA firms [verified, weak: https://www.aiaccountant.com/blog/why-are-so-many-accountants-quitting ; https://blog.ipleaders.in/overview-of-economic-challenges-that-ca-firms-are-facing-in-india/]. One market report says the shortage is most severe in Tier-1 cities [verified, weak: https://www.mordorintelligence.com/industry-reports/india-accounting-professional-services-market]. If that holds, a Tier-2 firm's limit may be finding clients or fees, not hours. That cuts against the capacity pitch for the target segment.
- If false: the capacity pitch misses the real constraint. For a firm that cannot find clients, saved hours have no use.
- **Q-020:** "Agar kal 20 naye GST clients aayein, le paoge? Nahi toh kya rokega: staff, time, ya fee kam hai?"
- Cheapest check: ask in every interview. Cost: 0 [estimate].

### ASM-021: The practice page fits how mid firms assign clients to juniors (several users, roles, partner review)
**Verdict: unproven-needs-test.** Not load-bearing.
- Evidence: the schema has org roles ADMIN, MEMBER, VIEWER (`packages/db/prisma/schema.prisma` L21-25) [repo]. The only `assignee` field found is on `CloseTask` (L625) [repo], not on clients or findings. A quick grep found no "reviewed by" or per-client assignment [repo, grep only, may be incomplete].
- If false: partners cannot see who did what. The tool stays with one person in the firm.
- **Q-021:** "Kaunsa client kaunsa junior karta hai, partner kab review karta hai? Software mein 'kisne check kiya, kisne approve kiya' dikhna chahiye?"
- Cheapest check: ask the first mid-size firm. Do not build before 2 firms ask. Cost: 0 [estimate].

### ASM-022: Pilots can run with the owner attaching 2B by loader script, and the in-app 2B bug will not hit a pilot
**Verdict: false for any firm that uses the app itself; ok-with-conditions only if the owner runs every pilot.** Load-bearing.
- Evidence: the owner's own README says an app upload creates a separate 2B connection, which "stops the investigation once two clients have one for the same month" (README L86-88) [claim, the owner's own words]. The loader needs `DATABASE_URL` access (README L59-61) [claim], so only the owner can use it. Every firm's data would then pass through the owner's hands, which runs into ASM-015 and ASM-042 (auditor 2).
- If false (as stated): any firm that tries two clients alone hits a broken run on day one. That also means "used without being asked" (verdict L21) cannot happen in the app.
- **Q-022:** "If a firm uploads 2B for two clients for the same month through the app, does the second run finish?" (a test, not an interview question)
- Cheapest check: do exactly that on the demo account. Cost: 15-30 minutes [estimate]. If it fails, the client-specific 2B upload screen is a precondition for monthly use of the app, not an option among three.

### ASM-023: The production deploy and demo account work for a live demo
**Verdict: unproven-needs-test.** Load-bearing.
- Evidence: not verified by the owner [measured]. The last commit is "changes for real data" [repo, git log], with no deploy record after it.
- If false: the 15-minute demo fails in front of the CA, and trust is lost in the first meeting.
- **Q-023:** "Has the owner logged in to production as the demo account and run one investigation, the PDF and the practice page end to end since the last deploy?"
- Cheapest check: do it, on a phone and on a laptop, the day before each demo. Cost: 20-30 minutes [estimate]. Keep a screen recording as a fallback in case the network fails in the meeting.

### ASM-024: Firms want a client-facing Health Check PDF under their name
**Verdict: unproven-needs-test.** Not load-bearing.
- Evidence: built (subject L16) [claim]. Never shown to a firm with real data. A risk this audit adds: when the CA firm keeps the client's books (as CA1's firm does, meeting L8), a report listing errors in those books is partly a report on the firm's own work [estimate]. Some firms will keep it internal. COMPLETE-IDEA's "charge each client for a health check" angle (L42) has not been tested [claim].
- If false: the report stays an internal file, and the branding work was spent for nothing.
- **Q-024:** "Ye report client ko bhejoge, ya sirf apni file ke liye rakhoge? Client se iske liye alag fee le sakte ho?"
- Cheapest check: show the sample PDF in the next 3 interviews and log "send / keep / bill". Cost: 0 [estimate].

### ASM-025: Output is good enough to go into working papers without rewriting
**Verdict: unproven-needs-test.** Not load-bearing.
- Evidence: the playbook calls this "the most valuable question" (L97-99) [claim]. It has never been asked, because no real output has been delivered [measured: 0 real files].
- If false: partners redo the output, and no time is saved.
- **Q-025:** "Ye output aapki working-paper file mein as-is jaayega, ya dobara banana padega? Kya badalna padega?"
- Cheapest check: ask it after the first real run. Cost: 0 [estimate].

### ASM-026: GST-practice CAs see payment data, so duplicate-payment checks are useful to them
**Verdict: unproven-needs-test.** Not load-bearing.
- Evidence: CA1's firm enters bills into Tally (meeting L8) [claim]. Whether it also enters payments and bank entries was not asked. A firm that only prepares returns from sales and purchase registers will have no payments to check [estimate].
- If false: the duplicate check, which COMPLETE-IDEA calls the real whitespace (§5) [claim], is unusable for a large share of GST-only firms.
- **Q-026:** "Kitne clients ka poora Tally (bank, payment entries) aapke office mein hota hai, aur kitne sirf purchase-sales register bhejte hain?"
- Cheapest check: ask. Cost: 0 [estimate].

### ASM-027: Firms hold the client's ledger and 2B every month
**Verdict: ok-with-conditions.** Load-bearing.
- Evidence: CA1's firm keeps the books for at least some clients (manual entry into Tally, meeting L8) [claim], so it holds the ledger for those clients. Firms that file returns typically hold the client's portal login and can download 2B [estimate]. Condition: true for clients whose books the firm keeps; unknown for clients who send summaries. The split per firm is unknown.
- If false: firms that get only summary figures cannot run 2B vs books.
- **Q-027:** "Kitne clients ka Tally data aapke office mein hai, kitne sirf summary ya Excel bhejte hain?"
- Cheapest check: ask. Cost: 0 [estimate].

### ASM-028: Firms have a monthly rhythm the tool fits (monthly filers, 2B on the 14th)
**Verdict: unproven-needs-test.** Load-bearing.
- Evidence: the dates are as given in context: GSTR-1 on the 11th, 2B on the 14th [claim context]. The two halves of the product fall in different windows (checker before the 11th; 2B review from the 14th until 3B). That gives two touchpoints a month, if habits form [estimate]. Against: QRMP clients (ASM-060), and the "month-end tool, not sticky" risk (COMPLETE-IDEA §11.4) [claim]. The local checker cannot be observed (A5), and the app's 2B path breaks for a firm on its own (ASM-022).
- If false: the verdict's "monthly users" count stays at zero because of cadence, not because of value.
- **Q-028:** "Is tool ko mahine ke kaunse din chalaoge? Har client ke liye, ya sirf problem wale ke liye?"
- Cheapest check: ask; then see whether the first tester comes back between the 14th and the 20th of the next month. Cost: 0 [estimate].

---

## 3. Summary table

| ASM | One line | LB | Verdict | Key evidence (tag) | Cheapest check, cost [estimate] |
|---|---|---|---|---|---|
| 001 | GSTR-1 mismatch is common beyond CA1 | yes | unproven-needs-test | 1 firm [claim] | Q-001 unprompted in next 3 interviews, Rs 0 |
| 002 | Portal gives no usable list of dropped bills | yes | **likely-false** | "Processed with Error" report lists invoices [verified A1]; owner's pain log agrees | Get one real error report, 1 message |
| 003 | Teams do not use the error report | yes | unproven-needs-test | Report needs download + offline tool [verified] | Q-003, or watch one upload, 30 min |
| 004 | 2025 HSN changes did not remove the wrong-HSN failure | yes | ok-with-conditions | HSN length errors still raised, but named; Table 12 check mostly warns [verified A2] | Save a bad-HSN JSON in draft, 1-2 h |
| 005 | 34/34 holds on real files | yes | unproven-needs-test | Same author for test and rules (A4); 0 real files [measured] | CA1's file through `portalErrors` matcher, 1 h once received |
| 006 | Real exports parse cleanly | yes | unproven-needs-test | Tally XML beta [claim]; 0 real files [measured] | 3 scrubbed exports, 1-2 h |
| 007 | Firms will mark cancelled GSTINs by hand | yes | **likely-false** | TallyPrime F6 bulk status from GSTR-1 [verified A3]; checker needs hand marking [repo] | Ask CA1 Tally version and F6 use, 1 message |
| 008 | 5/18 demo is close enough to real rate mix | no | unproven-needs-test | Other rates exist [verified F3] | Comes with ASM-005 |
| 009 | Fix belongs at upload, not at Tally entry | yes | unproven-needs-test (leaning false for TallyPrime) | CA1 asked for entry-time; Tally offers it [verified A3] | 1 question per interview |
| 010 | Minutes per mismatch are worth paying for | yes | unproven-needs-test | 1 h x 20 clients = Rs 13.9-23k/yr vs price Rs 25-40k [computed A6] | Time one upload on the 11th, 30 min |
| 011 | Checking, not data entry, eats capacity | yes | unproven-needs-test | CA1 led with paper-bill entry [claim] | Q-011 split, Rs 0 |
| 012 | English screens + Hindi enough | no | unproven-needs-test | No Gujarati; Gujarat demo [claim] | Q-012, Rs 0 |
| 013 | CAs give 35 min outside peaks | yes | unproven-needs-test | CA1's call cut short [claim]; Dec is GSTR-9 month [verified] | Offer 2-8 Jan slots, Rs 0 |
| 014 | Warm intros give interviews fast enough | yes | **likely-false** | 0 new interviews in 24 days [computed]; need 0.85/wk, or 4.2/wk for 31 Dec [computed] | Count sent asks; 5 a day for 10 days, about 6 h |
| 015 | Firms let a non-CA "run it for them" | yes | unproven-needs-test | Promised file not sent [claim] | Offer 3 modes (Q-015), Rs 0 |
| 016 | Firm reruns the checker monthly unprompted | yes | unproven-needs-test, unmeasurable as written | No telemetry by design (A5) | Agree a screenshot rule; owner decides if it counts |
| 050 | Owner has the hours | yes | **owner-call** | 85-109 h before any build, 8-10 h/wk [computed] | Hours column on scoreboard, 5 min/wk |
| 054 | Deck and field note help, not substitute | no | unproven-needs-test | Field note aimed at a go-between; states unasked "firm is full" (D-a) | Tag asks by asset, Rs 0 |
| 058 | Generated practice looks real to a CA | no | unproven-needs-test | Median client 8.2 Cr, 6/8 above 5 Cr [computed D-b] | Ask "kya nakli laga", Rs 0 |
| 060 | Enough clients file monthly | **yes (upgraded)** | unproven-needs-test | QRMP up to Rs 5 Cr [verified]; IFF monthly for B2B [verified] | Q-060, Rs 0 |
| 063 | GSTR-1A does not remove the pain | no | unproven-needs-test (weakened) | 1A adds same-period records before 3B [verified] | Q-063, Rs 0 |
| 017 | GSTR-9 Table 8 build useful this season | yes | **likely-false** (this season) | 15 days left [computed]; Table 8 mandatory [verified]; 1 data point [claim] | Ask 5 firms in Jan for FY26-27, Rs 0 |
| 018 | Saved minutes become valued capacity | yes | unproven-needs-test | Never asked; wage saving below price (A6) | Q-018 + "turned a client away?", Rs 0 |
| 019 | Firms give honest minutes | yes | unproven-needs-test | No GSTR-1 minutes recorded [claim] | Ask about last dated event, Rs 0 |
| 020 | Ceiling is checking hours | yes | unproven-needs-test | Staff shortage worst in Tier-1 [verified, weak] | Q-020, Rs 0 |
| 021 | Practice page fits junior/partner workflow | no | unproven-needs-test | Org roles only; no per-client assignee found [repo] | Ask first mid firm, Rs 0 |
| 022 | 2B bug will not hit a pilot | yes | **false** (self-serve) / ok-with-conditions (owner-run) | Owner's README says it stops the run [claim] | Two-client upload on demo, 15-30 min |
| 023 | Production and demo account work | yes | unproven-needs-test | Unverified [measured] | End-to-end run before each demo, 20-30 min |
| 024 | Firms want a client-facing PDF | no | unproven-needs-test | If the firm keeps the books, the report is partly about its own work [estimate] | Log "send / keep / bill" in 3 demos, Rs 0 |
| 025 | Output goes into working papers as-is | no | unproven-needs-test | Never asked [measured: 0 real runs] | Q-025 after first real run, Rs 0 |
| 026 | CAs have payment data for duplicate checks | no | unproven-needs-test | Not asked [claim] | Q-026, Rs 0 |
| 027 | Firms hold ledger + 2B monthly | yes | ok-with-conditions | CA1 enters bills in Tally [claim] | Q-027 split per firm, Rs 0 |
| 028 | Monthly rhythm fits | yes | unproven-needs-test | Two touchpoints (11th, 14th-20th) [estimate]; QRMP; A5; ASM-022 | Watch whether first tester returns, Rs 0 |

**Counts** [computed from the table]: 33 audited. ok 0; ok-with-conditions 2 (004, 027); unproven-needs-test 25 (001, 003, 005, 006, 008, 009, 010, 011, 012, 013, 015, 016, 054, 058, 060, 063, 018, 019, 020, 021, 023, 024, 025, 026, 028); likely-false 4 (002, 007, 014, 017); false 1 (022, for self-serve); owner-call 1 (050). Check: 0 + 2 + 25 + 4 + 1 + 1 = 33. ASM-009 sits in "unproven" but leans toward false for TallyPrime firms.

## 4. What this means for the plan (for the synthesis)

1. **Rewrite the GSTR-1 pitch before the next interview (cost: 0).** Drop "the portal gives no list". Lead with "upload once, know before the 11th". Test ASM-003 (do teams ignore the error report?) as the real question.
2. **The cancelled-GSTIN half of the checker needs either automatic status or a clear reason why Tally's F6 is not used.** Ask CA1 about their Tally version and F6 this week.
3. **Do not build GSTR-9 Table 8 now.** Ask about it in January, for next year.
4. **The 2B-for-two-clients bug decides whether the app can count toward "monthly use" at all.** Run the 15-minute test. If it fails, the client-specific 2B screen is a precondition, not a choice among three options.
5. **Agree now how checker use will be counted** (A5). Otherwise the most-used feature can never move the verdict row.
6. **Interview pace is the biggest risk on the scoreboard** (ASM-014). The checks above cost almost nothing. The asks have to be sent.
7. **Value cannot come from junior wages** (A6). Every interview must get the ceiling and the fee answers (Q-018, Q-020), or the price has nothing to stand on.
