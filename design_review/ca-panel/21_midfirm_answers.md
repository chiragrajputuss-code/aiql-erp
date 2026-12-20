# 21 midfirm: answers (round b)

Role: the AUTHOR of the subject, answering the mid-size multi-partner firm critic (`20_midfirm_questions.md`). Written 2026-12-16.
Reads: `00_subject.md`, `01_register.md`, `20_midfirm_questions.md`, the baseline files, and the product code where the critic's code reads could be re-checked.

**Simulation warning.** The critic's partner voice is SIMULATED. Where this file says "the critic is right", it means the critic's reasoning or code read is right. It does not mean a real mid-size firm wants anything. Every "a mid firm wants X" stays a hypothesis until a real firm says it in an interview.

**Tags.** [measured] given to the panel. [verified] checked now, URL or repo file given. [computed] arithmetic shown. [estimate] a labelled guess. [claim] quoted from the subject or baseline, not checked. UNSOURCED = no source found; the number is dropped or replaced.

**Answer types.** EVIDENCE (a cited source or measured fact) | TEST (the cheapest check, its cost [estimate], its pass bar) | OWNER DECISION (options and consequences) | EXTERNAL INPUT (exactly what to ask, and whom).

---

## 0. The critic's checks, re-checked by the author

| K | Critic said | Author's re-check | Result |
|---|---|---|---|
| K1 | No way for a second person to join a firm's account | Both user-creating routes make a new organisation: email signup (`apps/web/src/app/api/auth/signup/route.ts` L60) and Google sign-in (`apps/web/src/app/api/auth/google/callback/route.ts` L44-56). No invite API under `apps/web/src/app/api/v1/`. The team page still says "Manage roles and invite new members" (`apps/web/src/app/(dashboard)/settings/team/page.tsx` L21), so the screen promises a feature that does not exist | **CONCEDED** [verified, code read] |
| K2 | No review, exclude or approve step before the PDF; runs record "user" or "cron", not which user | `triggeredBy String // "user" \| "cron"` (`packages/db/prisma/schema.prisma` L432); disposition has a timestamp and no user (L509-510) | **CONCEDED** [verified, code read] |
| K3 | AcctQAI named in the body and file name; no scope line, reviewer or data-as-of line | Body sentence at `apps/web/src/app/api/v1/investigations/report/export/route.ts` L72; file name L127; footer "with AcctQAI (acctqai.com)" at `apps/web/src/lib/audit-report-pdf.ts` L239-242. One correction: the "AcctQAI has identified" sentence appears only when some earlier finding has since resolved (`ledger.resolvedTotalRs > 0`, L71), so it is absent from a first-month report. The footer and the file name are always there. The hero number adds "at risk" and "opportunity" (L95) | **CONCEDED**, with that one correction [verified, code read] |
| K4 | PDF only; no Excel or CSV of findings or evidence | `apps/web/src/app/api/v1/investigations/` holds clients, findings, history, report, run; the export route is PDF only | **CONCEDED** [verified, code read] |
| K5-K6 | Table 8 for FY 2025-26 needs 20 monthly 2Bs and next year's 3B | Agreed; the taxmann source is the one the register already uses | Accepted [verified by critic] |
| K7 | Monthly tables expire after 90 days, so an annual view needs a re-upload | Schema comment L379-382 | **CONCEDED** [verified, code read] |
| K13 | Gen GST and others already list 9/9C and 2B vs books | Further: Gen GST imports the Table 8A data (https://blog.saginfotech.com/import-gstr-9-table-8a-data-2a-gen-gst-software); Masters India has a "GSTR-9(8A) vs purchase register" module with an invoice-level bucket report (https://docs.mastersindia.co/masters-india-gst-software/introduction/reconciliation/gstr-9-8a-vs-purchase-register-reconciliation); ClearGST has "8A vs PR matching" (https://docs.cleartax.in/product-help-and-support/for-large-businesses/cleargst/reconciliation/gstr9-table-8a-vs-pr-matching). Neither page says whether its buckets are by cause (17(5), credit note, timing to 8C) | Strengthens the critic [verified] |
| K15 | About 86 findings a month for 80 clients | The demo is planted on purpose: 54 problems over 56 client-months = 0.96 per client-month [computed from [measured] 54 and README 8 x 7 = 56]. Real books may carry more or fewer. The 86 is a demo-density number, not a forecast. The real rate is UNSOURCED until Q-MF-30 runs | Number withdrawn as a forecast; the review-load concern stands |

Also checked: there is no consent step in the upload flow; "consent" appears only on the privacy page (`apps/web/src/app/privacy/page.tsx`) [verified, code grep]. The playbook's data answer says "stored in India" (`outreach/ca-outreach-playbook.md`, objection cheat-sheet), but CLAUDE.md names Groq and Anthropic as the LLM providers, so masked text leaves India. Register C-18 is right, and the playbook line is wrong as written.

---

## 1. What the author concedes, and what changes

| # | Conceded | What changes in the subject or plan |
|---|---|---|
| X1 | "Every decision stays with the CA" is a policy sentence, not a product behaviour (K2, K3) | Subject L9 should say: "The CA decides what to send. Today the PDF has no review step, so a reviewer must read it before it leaves the office." No build is implied; see Q-MF-33 |
| X2 | The PDF can mislead by omission. It says nothing about 17(5) (0 of 2 caught [measured]), and its one big number adds two kinds of money | Do not show the PDF to a partner as "ready to send". Show it as "draft, needs your review". The scope-line decision is in Q-MF-33 |
| X3 | The practice page is a one-login page. A team cannot share it (K1) | Mid firms with several staff cannot be "monthly users" as built. Treat them as interview sources for now, not as verdict users |
| X4 | GSTR-9 Table 8 cannot be built usefully this season: 15 days to the due date [computed F5], no 3B or 8A reader, 90-day deletion (K7), and paid tools already do invoice-level 8A vs PR matching (K13) | Remove Table 8 from the "next build" options for December 2026. Re-open it only after Q-MF-01, 02 and 03 have real answers, and no earlier than mid-2027 for the FY 2026-27 return |
| X5 | The data answer "stored in India" is incomplete (C-18) and there is no consent step for 90-day retention (C-17) | Write the one-page data note (Q-MF-24) with the honest wording before any firm is asked for a hosted upload |
| X6 | The subject's "scored on four counts" misstates the verdict rule, which decides on payers and monthly users only (register C-2) | Subject L48 should read: "tracked on four counts; decided on two (payers, monthly users)" |
| X7 | CA1's 30-60 minutes for Table 8 [claim] came from one small practice and cannot be used for a manufacturer | Stop quoting 30-60 minutes as a general figure. Quote it only as "one small practice said" |
| X8 | The team page text "invite new members" promises something not built | Copy fix or a known-gap line in the README; owner decides (Q-MF-20) |

**Where the author does not concede (defence).**
- **The mid firm is not the subject's main target.** The context names "GST-heavy practices, mostly Tier-2 and Tier-3". The critic's persona is a 25-person audit-led firm with ₹10-100 Cr manufacturing clients. Most of the critic's "no gain" findings are true for that firm, but they show the product is not yet for that firm. They do not show it fails the GST-heavy small practice. The owner decides whether mid firms are in scope before 28 Feb (Q-MF-19).
- **"Monthly is the wrong yardstick" is true for the mid firm's annual work, not for its GST clients.** Any of its clients above the QRMP limit files GSTR-1 monthly, and 2B arrives monthly [claim context]. Whether a mid firm's team runs a monthly check is the open question (Q-MF-14), not a settled no.
- **The scenario's Table 8 minutes (4 to 8.5 hours) are all [estimate].** They are as unsourced as CA1's 30-60 minutes are thin. Neither may be used for pricing until Q-MF-01 is asked.

---

## 2. Answers, in order

### Q-MF-01. Table 8 minutes for the biggest and smallest GSTR-9 client, by role
**EXTERNAL INPUT.** Ask the next 3 firms that do GSTR-9 for clients above ₹5 Cr, in the first half of January 2027, while the season is fresh: "Is saal ke sabse bade GSTR-9 client ka Table 8 karne mein kitna time laga? Article, semi-senior, manager: kisne kitne minute? Aur sabse chhote client ka?" Record the client's turnover band and whether the client has imports, RCM or capital goods. Ask the staff member who did it as well as the partner (Q-MF-06). Until then the only figure is CA1's 30-60 minutes [claim], from one small practice.

### Q-MF-02. The most common cause of the 8D difference
**EXTERNAL INPUT.** Same interviews as Q-MF-01: "Pichhle saal ke 5 GSTR-9 clients mein Table 8 ka difference kis wajah se aaya: credit note, timing (agle saal 3B mein liya), 17(5) blocked, 6A1 ya 6B ki galti, supplier late? Har client ka sabse bada reason?" Log one main reason per client. If 17(5) is the main reason in 2 or more of the 5, record that the current engine cannot help (0 of 2 [measured]).

### Q-MF-03. Do existing tools already give an 8D bridge by cause, with invoice lists?
**EVIDENCE (partial).** Checked now: Masters India has an invoice-level "GSTR-9(8A) vs purchase register" bucket report [verified: https://docs.mastersindia.co/masters-india-gst-software/introduction/reconciliation/gstr-9-8a-vs-purchase-register-reconciliation]. ClearGST has "8A vs PR matching" with a downloadable report [verified: https://docs.cleartax.in/product-help-and-support/for-large-businesses/cleargst/reconciliation/gstr9-table-8a-vs-pr-matching]. Gen GST imports Table 8A data [verified: https://blog.saginfotech.com/import-gstr-9-table-8a-data-2a-gen-gst-software]. TallyPrime exports GSTR-9 data for comparison in the offline tool; no built-in Table 8 bridge was found [verified: https://tallysolutions.com/smart-moves/expert-insights/found-a-difference-in-gstr-9-how-to-address-it-and-pay-additional-liability-through-drc-03/]. **Not found:** whether any of them buckets the difference *by cause* (17(5), credit notes, timing to 8C, 6A1 errors). That part is UNSOURCED. The remaining step is the interview line "Aapka software 8D ka breakup deta hai, ya sirf match / unmatched?" This answer supports X4: invoice-level matching is already sold, so the only possible gap is cause-bucketing.

### Q-MF-04. Where would saved time go, and is it manager time or only article time?
**EXTERNAL INPUT.** This is already in the interview guide (`outreach/pain-log.md` L32) and was never asked of CA1. Add the second half: "Manager ka review time bachega, ya sirf article ka?" Ask a partner and, separately, a manager. Pass bar for the capacity thesis in a mid firm: the manager names review minutes saved, not only article minutes.

### Q-MF-05. If 20 new audit clients came tomorrow, what would stop you?
**EXTERNAL INPUT.** Also already in the guide (pain-log L29). For a mid firm, ask the partner: "Agar kal 20 naye audit clients aayein, le paoge? Nahi toh kya rokega: manager, articles, partner ka time, ya fees?" Log the first answer word for word. If the answer is "managers" or "articles leaving", the hours pitch is aimed at the wrong constraint for this kind of firm (ASM-020), and the pitch becomes "one method a new article can learn" (Q-MF-25).

### Q-MF-06. Ask minutes twice: partner and the staff member who did the work
**OWNER DECISION.** Options: (a) adopt the method in every interview where staff are present. It costs about 10 extra minutes per interview [estimate] and needs a second person to be free. (b) Partner-only interviews: faster, but any per-step minutes stay [estimate]-grade. Recommendation: (a) wherever possible; when only the partner is there, tag their minutes "partner's estimate" in the pain log. No pain-log score may reach 12+ on partner-only minutes.

### Q-MF-07. Who does the GST work, who reviews, who signs, and should the software show it?
**EXTERNAL INPUT.** Ask a mid firm's partner or office manager: "Client ka GST kaam kaun karta hai, manager kab review karta hai, partner kab sign karta hai? Software mein 'kisne kiya, kisne review kiya' dikhna chahiye, ya ye aapke Excel / register mein already hai?" The last clause matters. If the firm already tracks this elsewhere, a review trail inside AcctQAI is not needed for a pilot. As built there is no such trail (K1, K2) [verified].

### Q-MF-08. Two clients' 2B for the same month through the UI
**EVIDENCE.** The owner's own README already states the result: in-app 2B upload "creates a separate 2B connection, which stops the investigation once two clients have one for the same month" (`demo-firm/README.md`, "What the product does not catch yet") [claim, the owner's own note]. So the UI fails this test as built. A production run would only confirm it. The consequence is that no firm can run two clients a month without the owner's loader script, so "firms using monthly" cannot move unless either (a) the owner runs the loader for each pilot firm (a service, not a tool), or (b) the client-specific 2B screen is built. Which one is an owner decision under rule 1, "build only what a real file proved". Building becomes justified on the day a real firm with real files wants to run a second client by itself.

### Q-MF-09. End-to-end production demo, including PDF export, on a phone hotspot
**TEST.** Cost: about 45 minutes of owner time [estimate]. Steps: log in to production as the demo account; open Practice; run one investigation for October 2026; export the PDF; repeat on a phone hotspot. Also check that the build on the server matches the latest commit. The owner's notes record that the health endpoint once stayed green while production ran a two-month-old build [claim, owner's notes], so a green health check does not prove the deploy is current. Pass bar: all steps finish without an error; the run shows the expected findings for the planted client [measured: 18 of 18 offline]; the PDF opens; the hotspot run's longest wait is under 30 seconds [estimate of a partner's patience]. Do this before the next interview.

### Q-MF-10. Would you send this PDF to a client on your letterhead? What would you remove or add?
**EXTERNAL INPUT.** Show the real exported PDF from Q-MF-09 to 3 partners. Do not show the sample report page; it may differ from the live export. Ask exactly: "Ye aap client ko bhejoge? Apne letterhead pe? Kya hatana padega, kya jodna padega pehle?" Write down every edit they name. Pass bar for keeping the PDF as a feature: 2 of 3 would send it after edits they can make in under 10 minutes. If 0 of 3 would send it, the PDF becomes an internal working note.

### Q-MF-11. Does the output go into working papers as-is? Excel or PDF?
**EXTERNAL INPUT.** This is the playbook's Message 6 question ("the most valuable question in this playbook") and has never been asked, because no real output has been delivered. Ask it after the first real client month, not after the demo. Add "Excel chahiye ya PDF?" If the answer is "Excel", that is real evidence for an export (K4), and it is the cheapest build in this area [estimate: a CSV of evidence rows is a few hours]. It is still a build, so it waits for the answer.

### Q-MF-12. Do you get full Tally data (bank, payments) for audit clients? For GST-only clients?
**EXTERNAL INPUT.** Ask a mid firm and a small GST-heavy firm the same question and count by type: "Kitne clients ka poora Tally data (bank aur payments samet) aata hai? Kitne sirf purchase register?" Also ask: "Duplicate payment mile toh audit file mein jaayega ya client ko letter mein?" This tests ASM-026 and the critic's point that for an audit client this is an audit finding, not a GST finding.

### Q-MF-13. How many clients' Tally data sits in the office or on remote access?
**EXTERNAL INPUT.** Ask with the pain-log firm question (L19-20): "Kitne GST clients ka Tally data office mein hai ya remote access hai, kitne sirf summary ya purchase register bhejte hain?" Log a count per type. If under half of a firm's GST clients send a full ledger [estimate threshold], 2B vs books cannot be that firm's monthly habit.

### Q-MF-14. When would you run this: monthly after the 14th, year-end, audit time? For all clients or only big ones?
**EXTERNAL INPUT.** Ask after the firm has seen a real result, not after the demo: "Is tool ko kab chalaoge: har mahine 14 ke baad, sirf saal ke end mein, audit ke time? Har client ke liye ya sirf bade ya problem wale clients ke liye?" Log the answer next to Q-060 (monthly vs QRMP count). This answer decides Q-MF-19.

### Q-MF-15. Who decides on software, how long it takes, from which budget
**EXTERNAL INPUT.** Ask every firm with more than one partner: "Naya software kharidne ka faisla kaun karta hai: ek partner, sab partners, ya office manager? Pichhli baar kitna time laga? Bill kaise hota hai: card, invoice, saal ka?" If the answer is "partners' meeting, next quarter", record that this firm cannot be a payer by 28 Feb, which is 74 days away [computed F4], and move it to "learning".

### Q-MF-16. Weekly build hours vs conversation hours
**OWNER DECISION.** Options: (a) add two columns, "build hours" and "CA conversation hours", to the weekly scoreboard in `outreach/90-day-verdict.md`, filled every Sunday, with a one-line reason for any week where build hours are higher. Cost: about 5 minutes a week [estimate]. (b) No change, and rely on rule 2 ("every week has interviews"). History argues for (a): the milestones for 1, 7 and 15 Dec were missed (register C-1), and the owner's notes record that asset-building displaced sending messages in October and November [claim, owner's notes]. Recommendation: (a). Adding a column does not edit the verdict rule, so rule 5 does not apply.

### Q-MF-17. Open a mid-firm interview without naming GSTR-1; does the upload mismatch come up?
**TEST.** Cost: no extra time; it is a rule for how the interview opens. Pass bar: in 3 mid-firm interviews, the GSTR-1 upload mismatch comes up unprompted in at least 1. If it comes up in 0 of 3, GSTR-1 is not the lead pitch for mid firms (ASM-055). It may still be the lead for small trading-client practices; Q-001 tests that separately.

### Q-MF-18. Replies to the GSTR-9 hook since November; the next dated hook after 31 Dec
**OWNER DECISION.** On replies: the repo cannot answer. `outreach/ca-pipeline-tracker.csv` holds only the example row [verified, file read], and the scoreboard's only filled week (29 Nov) shows 1 interview [claim]. Only the owner knows the count; it should go into the tracker this week. On the next hook, options with dates:
- (a) **The monthly GSTR-1 deadline (11th) and 2B (14th).** It comes every month, needs no new feature, and fits a monthly tool. It is not a deadline a mid firm fears.
- (b) **Rule 37, the 180-day non-payment reversal.** It rolls every month and is already in playbook Message 2. It needs payment data (Q-MF-12), and the product does not check it today [estimate from the subject's "built" list, which does not mention it]. As a hook it needs a feature, so it waits.
- (c) **The March year-end close and audit planning (Jan-Mar).** This fits a mid firm's calendar, but the product has nothing year-end specific.
Recommendation: (a) for all firms from January. For mid firms, open with the hours question rather than a hook (Q-MF-17).

### Q-MF-19. Which counts decide the row on 28 Feb; can "monthly" mean "in season" for an annual tool?
**OWNER DECISION.** The verdict file already decides it: the row depends on payers and monthly users only, and "use" means "ran it on real client data at least twice, without being asked" [claim, verdict L15-21]. Options:
- (a) **Keep the rule.** Mid firms count only if they use it monthly. Consequence: a mid firm that would use an annual tool scores 0. That is accurate, because no annual tool exists before 28 Feb (X4).
- (b) **Add a dated note** that "use" includes "ran it twice in the season it is for". Consequence: this changes nothing before 28 Feb, because there is no season tool, and it opens the door to editing the rule after the fact (rule 5).
Recommendation: (a), and a one-line dated note saying mid firms are interview sources, not expected verdict users, for this 90-day window. Also fix the subject's "scored on four counts" wording (X6).

### Q-MF-20. Can a second person join an existing firm account today?
**EVIDENCE.** No, by any route in the app. Email signup and Google sign-in each create a new organisation (K1, re-checked above) [verified, code read]. The only remaining route is a manual database change by the owner (moving a signed-up user's `orgId` to the firm's organisation). That has not been tried, and it needs production database access, which the owner must run by hand. Owner decision that follows: (a) for a 3-person pilot, do the manual move per user and record it [estimate: 30 minutes per pilot firm, including checking roles]; (b) build an invite flow only after a real firm asks to add a second person. Also fix or caveat the team page's "invite new members" text (X8), because it promises a feature that does not exist.

### Q-MF-21. What category is this report: advisory letter, management letter, certificate? UDIN?
**EXTERNAL INPUT.** Ask a partner who signs audit reports: "Is report ko aap kis category mein rakhoge: advisory letter, management letter, ya certificate? UDIN lagega?" Background [verified by critic K10, https://www.icai.org/post/15505]: UDIN covers certificates, GST and tax audit reports, and other attest functions. Whether a "health check" counts as attest work is a judgement for a CA, not for the owner. If 2 of 3 partners say "certificate-like", the PDF's title and wording must change before any firm sends it.

### Q-MF-22. If the report says "ITC checked", misses 17(5), and a notice follows, who is responsible, and what wording would feel safe?
**EXTERNAL INPUT.** Ask it word for word as the critic wrote it, of a partner and of a notices-practice CA. Bring one sample scope line to react to, not to sell: "Is report mein 17(5) blocked credit, RCM aur import ITC check nahi hue." The facts behind the question: 17(5) is 0 of 2 [measured], and the PDF has no scope statement (K3) [verified]. Log the wording they would accept.

### Q-MF-23. Who follows up with a supplier who has not filed: the firm or the client's purchase team?
**EXTERNAL INPUT.** Ask both kinds of firm: "Supplier ne file nahi kiya: supplier ko aap follow up karte ho, ya client ka purchase department? Draft message kisko chahiye: aapko ya client ko?" If the answer is "the client", the vendor drafts are a client-side feature, and the pitch to the CA should present them as "something you hand your client".

### Q-MF-24. A one-page data note: will you put a client's ledger in after reading it?
**EXTERNAL INPUT**, after the owner writes the note. The note must state, in plain words: hosted on AWS Mumbai [claim subject L18]; names and amounts are masked before any LLM call [claim, design; not independently audited]; masked text goes to LLM providers that may process it outside India (CLAUDE.md lists Groq and Anthropic) [claim; their processing locations are not verified here]; uploaded tables are kept 90 days, then deleted [claim; schema comment verified]; who at AcctQAI can see data (the owner); what happens to data if the product stops. It must not say "stored in India" without that qualification (X5). Writing it takes about 1 hour [estimate]. Ask a mid firm's partner or IT person: "Ye padh ke client ka ledger daaloge? Client se permission loge? Engagement letter mein kuch badalna padega?" Pass bar: 1 firm agrees in writing to one month. If none does, plan step 2 runs on the local checker only.

### Q-MF-25. How long to teach a new article 2B reconciliation; is there one firm format?
**EXTERNAL INPUT.** Ask the manager, not the partner: "Naye article ko 2B reconciliation sikhane mein kitna time lagta hai? Har article apna Excel banata hai ya firm ka ek format hai?" If training takes weeks and every article uses a private format, log "one method for the whole team" as a candidate pitch. It stays a hypothesis until 2 firms say it.

### Q-MF-26. What would this replace? Name one thing you would stop paying for or stop doing
**EXTERNAL INPUT.** Ask at the end of the first real-file conversation: "Ye tool kis cheez ki jagah lega? Kaunsa Excel, kaunsa software, kaunsa kaam band hoga?" Accept only a named item. "Kuch nahi, add-on hoga" is a valid answer and must be logged as such. It is direct evidence on CA1's "why another subscription" objection (CL-23).

### Q-MF-27. Current annual software spend; what price feels fine, what feels expensive?
**EXTERNAL INPUT.** Ask the money questions already in the guide (pain-log L35-36) and add: "Ek naya tool kitne mein 'theek' lagega, kitne mein 'mehenga'?" Anchors for the owner only, not to quote: Tally Gold TSS about ₹13,500 a year [verified by critic K12]; Gen GST ₹7,000-15,000 [verified, unofficial listings, K13]; the playbook's ₹25,000-40,000 per firm [claim]; the critic persona's ₹5,000-15,000 for a season tool [estimate, simulated]. The two baselines disagree on price (register C-5), and a price must exist before 15 Jan (C-4). The price decision belongs to the synthesis and the owner, not this file.

### Q-MF-28. Tax audit: how do you do Clause 44 and ITC reconciliation, and how long does it take?
**EXTERNAL INPUT.** This is already the playbook's second research question ("At tax-audit time, what do you still do by hand?") and Message 8 names Clause 44. Ask a mid firm in January, when the September-October tax audit season is 3 months old [estimate of season timing]: "Tax audit mein Clause 44 aur ITC reconciliation kaise karte ho? Kitna time, kis role ka?" Log it as a candidate pain. Rule 4 of the verdict forbids building it unless it scores higher than GSTR-1 in the pain log.

### Q-MF-29. Rule 11(g) audit trail on clients' software; does this tool need its own trail?
**EXTERNAL INPUT.** Ask an audit partner both halves: "Clients ke software ka audit trail check karna kitna kaam hai?" and "Is tool mein kisne chalaya, kisne approve kiya, ye record zaroori hai, ya aapke working papers mein kaafi hai?" Fact for context: AcctQAI records no user per run or per disposition (K2) [verified]. Rule 11(g) applies to the client's accounting software [verified by critic K11]. Whether a review aid must itself keep a trail is the partner's view to collect, not a legal fact.

### Q-MF-30. On the first real manufacturer's month: lines failed, findings, findings accepted, review minutes
**TEST.** Cost: owner 3-5 hours for the run and verification, plus about 1 hour of a manager's time [estimate]. It needs a firm that has agreed under Q-MF-24, or a past month under Q-MF-32. Record (a) lines that failed to load, (b) findings, (c) findings the manager accepted as correct, (d) the manager's review minutes. Pass bar: (a) under 1% of lines [estimate threshold]; (c)/(b) at least 80% [estimate threshold, to be fixed by the owner before the run so it cannot move afterwards]; (d) under the minutes the firm spends today on the same month (from Q-MF-01 / Q-MF-04). Demo figures for comparison: 18 of 18 planted caught, 60 findings, none without a planted cause [measured], on ledgers of 326-4,987 rows over 7 months [claim README].

### Q-MF-31. On 3 real client months: of "in 2B, not in books" bills, how many were timing, not the client's, or missing expenses?
**TEST.** Cost: about 1 hour per month with the client's accountant, after the run [estimate]. Pass bar for keeping "book it, or reject in IMS" as the label: no bill that turned out to be timing (booked the next month) was labelled in a way that led anyone to reject it. If even 1 genuine invoice would have been rejected because of the label, change the label to "ask the client first; do not act in IMS until confirmed". CA1 already reported mistaken IMS rejections [claim], so this risk is real.

### Q-MF-32. Will you test the tool on last year's filed data, where the answer is already known?
**EXTERNAL INPUT.** Ask a careful firm: "Kya aap pichhle saal ka koi filed mahina (ledger aur 2B) dekar tool test karoge, jahan answer pehle se pata hai?" The author adds one point: this fits the 2B vs books engine that exists today, monthly, not only a future Table 8. A filed month of FY 2025-26 involves no live decision and has a known outcome, so it is the lowest-risk real-file test for any firm. It counts toward "firms with a real file tested" [claim, verdict scoreboard column]. It does not count as "use", which means two runs without being asked.

### Q-MF-33. Should the PDF have a review gate, a scope paragraph, the reviewer's name, and no "AcctQAI" in the body or file name?
**OWNER DECISION.** Split into two classes:
- **Accuracy fixes (no new feature).** A scope line listing what was not checked (at least 17(5)) [measured gap]; the "AcctQAI has identified" sentence changed to the firm's voice; the file name without "AcctQAI"; the hero number split into "at risk" and "opportunity" instead of added together. Cost: about 1-2 hours [estimate]. These remove a statement the product cannot stand behind. They do not add capability, so they arguably fall outside rule 1. Consequence if not done: any PDF a partner sees now overstates the scope of the check (K3).
- **New features.** A review gate with per-finding approve or exclude, and a reviewer's name. Rule 1 applies: wait for Q-MF-10 and Q-MF-11 answers from real partners.
Recommendation: decide the accuracy fixes now, in writing, before the next partner sees the PDF. Hold the review gate until 2 of 3 partners ask for it.

### Q-MF-34. What will your IT person or partner ask about this product? Collect the list word for word
**EXTERNAL INPUT.** Ask at the end of every mid-firm or tech-forward interview: "Is product ke baare mein aapka IT wala ya partner kya poochega? List bata dijiye." Keep the list word for word in the pain log, and merge the answers into the Q-MF-24 data note after 3 firms. Background: DPDP Rules 2025 duties on security and retention start around May 2027 [verified by critic K14, https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc20251117695301.pdf], so these questions will get sharper during 2027.

---

## 3. Count and coverage

- Questions answered: 34 of 34 [computed].
- By type [computed by count]: EVIDENCE 3 (Q-MF-03 partial, 08, 20); TEST 4 (09, 17, 30, 31); OWNER DECISION 5 (06, 16, 18, 19, 33); EXTERNAL INPUT 22 (01, 02, 04, 05, 07, 10, 11, 12, 13, 14, 15, 21, 22, 23, 24, 25, 26, 27, 28, 29, 32, 34). Check: 3 + 4 + 5 + 22 = 34.
- Every assumption in the area (ASM-017 to 029, 053, 055, 062, 064) has at least one answered question, using the critic's own coverage map.
- Numbers withdrawn or marked UNSOURCED: the 86 findings a month as a forecast (K15); cause-bucketing in competitor tools (Q-MF-03); the scenario's Table 8 minutes stay [estimate] and are not used for price.

## 4. Net effect on the subject (author's proposal for the synthesis)

1. **Build list:** drop GSTR-9 Table 8 for this season (X4). Of the remaining two, the client-specific 2B screen is the only one that removes a documented blocker to a firm running more than one client alone (Q-MF-08). It is built only when a real firm with real files hits that blocker. The PDF accuracy fixes in Q-MF-33 are a correction, not a feature, and are the owner's call now.
2. **Pitch to mid firms:** no product pitch yet. Interview them for the hours, ceiling, review and procurement questions (Q-MF-01, 05, 07, 15, 25, 28). Do not count them as payers before 28 Feb unless one partner is on a real file by mid-January [estimate, from the critic's procurement reasoning].
3. **Before any hosted real-file month:** the data note (Q-MF-24), the production run (Q-MF-09), and a known-answer past month as the first test (Q-MF-32).
4. **Wording fixes in the subject:** L9 (X1), L48 (X6), and CA1's Table 8 minutes quoted as one practice's figure (X7).
