# 40 Techfirm: questions (round a)

Critic role: a partner in a tech-forward metro CA firm (Mumbai, Delhi or Bengaluru), 400+ GST clients, already paying for one or two GST SaaS tools plus Excel macros. Written 2026-12-16.

**SIMULATED PERSONA.** I am not a real CA. Every "we want", "we would", "we pay for" below is a hypothesis for the owner to test in a real interview. It is not evidence. The only customer evidence is one interview (CA1), and CA1 is a Tier-2 style GST practice, not a firm like mine.

Tags: [measured] = panel facts or a check run on the repo today. [verified] = web, URL given. [computed] = arithmetic shown. [estimate] = labelled guess. [claim] = from the subject or baseline, not checked.

---

## 0. What I checked before speaking (cheap checks, run today)

| # | Check | Result | Tag | Source |
|---|---|---|---|---|
| T1 | Does TallyPrime validate buyer GSTIN status in bulk from inside GSTR-1? | Yes. "GSTR-1 > F6 (Validate Party GSTIN/UIN)" checks parties in the return period and reports active, inactive, cancelled or provisional. Needs a live portal session, logged in with e-Invoice or e-Way Bill credentials. Tally's advice for a cancelled buyer: move the bill from B2B to B2C | [verified] | https://help.tallysolutions.com/tally-prime/gst-master-setup/how-to-validate-gstin-and-hsn-online-in-tallyprime/ ; https://tallysolutions.com/gst/how-to-validate-party-gstin-uin-in-tallyprime/ ; https://help.tallysolutions.com/?p=169812 |
| T2 | Does TallyPrime validate HSN before GSTR-1? | Tally help says invalid HSN can be validated online "using your e-Invoice or e-Way Bill credentials". It does not say what happens for a client with neither | [verified] | https://help.tallysolutions.com/?p=169812 |
| T3 | Does Gen GST (SAG Infotech) catch cancelled buyer GSTINs and wrong HSN before GSTR-1 upload? | Its own blog, updated 24 Aug 2026: "The system will bring out the Cancelled/Suspended GST no. list from the existing records" and "will bring out the incorrect HSN code that the user has entered", before the file goes to the portal | [verified] (vendor claim) | https://blog.saginfotech.com/?p=25865 |
| T4 | Does Clear GST validate GSTR-1 before upload? | Clear's help doc: "200+ validations, such as HSN Validations, GSTIN Validation and Tax rate v/s tax amount mismatch", and "40+ exclusive pre-upload validations", including a check "if any GSTIN is inactive for the selected return period". The doc does not list an IGST vs CGST+SGST (place-of-supply) check; Clear's enterprise page says it validates "place-of-supply before you file" | [verified] (vendor claims) | https://docs.cleartax.in/product-help-and-support/clear-finance-cloud/gst-compliance/gstr-1-filing ; https://cleartax.com/in/indirect-tax-compliance |
| T5 | Does Clear do IMS bulk actions and 2B vs books? | Its page: "bulk accept, reject, and pending actions, plus IMS-vs-PR reconciliation for an accurate 2B", plus "Automated Rule 42 and 180-day reversals" | [verified] (vendor claim) | https://cleartax.com/in/indirect-tax-compliance |
| T6 | Clear's plan for CA firms | "Expert Pack": up to 300 GSTINs, 3,000 invoices per GSTIN per year, 5 users; a separate unlimited-GSTIN pack exists. A real INR price is not shown publicly (the $1,000 on the page also appears on unrelated products, so I do not trust it) | [verified] structure; price unknown | https://cleartax.in/services/gst_for_ca_and_experts_pack_300GSTIN/p ; https://cleartax.in/services/gst_for_ca_and_experts_pack_unlimitedGSTIN/p |
| T7 | Clear's security credentials | Clear says it holds SOC 2 Type II and ISO 27001:2022 (global trust centre). Data residency is not clearly stated | [verified] (vendor claim) | https://www.cleartax.com/global/trust-center ; https://docs.cleartax.in/cleartax-docs/compliance/cleartax-compliance-program/soc-2 |
| T8 | GSTHero IMS | Supplier-wise tracking of accepted, rejected and pending invoices; claims it logs actions the portal does not. No public price | [verified] (vendor claim) | https://gsthero.com/ims/ ; https://g2.com/products/gsthero/pricing |
| T9 | Suvit | suvit.io now redirects to "Vyapar TaxOne". Price is behind a sign-up; 7-day trial; "30+ smart checks" linked to GSTR-1 pre-validation (no list of which checks) | [verified] | https://taxone.vyapar.com/pricing ; https://taxone.vyapar.com/post/gstr1-pre-validation-guide |
| T10 | Free 2B vs books tools | "GST Reconcile" is listed as free for CAs; free Excel utilities exist on TaxGuru and CAclubindia; an Excel kit sells at Rs 1,699 [verified] | [verified] | https://www.producthunt.com/products/gst-reconcile ; https://www.g2.com/products/gst-reconcile ; https://taxguru.in/goods-and-service-tax/gstr-2b-books-reconciliation-free-excel-based-automation-tool.html ; https://superprofile.bio/vp/itc-recondesk-plus |
| T11 | Price anchors I already pay | TallyPrime TSS renewal: Silver Rs 4,500/yr, Gold Rs 13,500/yr (+18% GST). Gen GST desktop Rs 5,000 + Rs 2,000 updates (undated post); listing site Rs 5,000 ex-GST | [verified] | https://tipl.tallysolutions.com/renew-tss ; https://blog.saginfotech.com/new-price-list-sag-infotech-software-tax-practitioners ; https://www.techjockey.com/detail/gen-gst-software |
| T12 | Portal's own GSTR-1 error report | After upload, status "Processed with Error" and an error report link; guides say it takes about 10-20 minutes to generate, and it lists errors per transaction. Can be opened in the offline tool to correct | [verified] (secondary guides) | https://taxguru.in/?p=623371 ; https://cleartax.in/s/gstr-1-json-errors-resolutions |
| T13 | DPDP Rules timeline | Notified Nov 2025; core data-fiduciary duties (notice, security safeguards, breach reporting, retention) apply after 18 months, about May 2027 | [verified] (secondary) | https://yourstory.com/2025/11/digital-personal-data-protection-dpdp-rules-2025-rollout-over-18-months ; https://www.legal500.com/firms/237811-saga-legal/c-india/news-and-developments/the-privacy-timer-starts-now-analysing-the-dpdp-rules-and-its-18-month-countdown |
| R1 | Does the checker HTML make network calls? (static scan of `tools/gstr1-check/dist/gstr1-check.html`, 1,613,862 bytes) | No `fetch(`, `XMLHttpRequest`, `sendBeacon`, `WebSocket`, external `<script src>` or `<link href>` found. Two government URLs appear: the Search Taxpayer page, opened only by `window.open` on a button click (page.html L140, L313), and the HSN master source URL as text. **It does write buyer GSTIN statuses to the browser's localStorage** (page.html L138-143), so it stores data on the laptop | [measured] static only; no runtime network-tab test | repo |
| R2 | Is "Plain-English and Hindi queries" reachable by a customer? | No. Commit 2ac7c65 (21 Nov 2026) hides `/query` and per-connection `chat` routes from customers (`apps/web/src/lib/hidden-routes.ts`) and removed the team invite | [measured] | repo |
| R3 | Where does LLM text go? | Investigation narration calls `https://api.groq.com/...` (`apps/web/src/lib/investigations/llm-fn.ts` L11); the proxy also has Anthropic, OpenAI and Azure endpoints. The privacy page names "Groq / Anthropic" and says GL tables are kept 90 days, and that "our engineering team may access anonymised telemetry" | [measured] | repo; whether Groq processes outside India is [estimate, to verify] |
| R4 | Does the upload flow ask for consent to keep data 90 days? | A text search of the upload components and confirm-upload route found no consent wording | [measured] grep only; a UI walkthrough could prove otherwise | repo |

**What this does to the room.** On paper, the three tools my firm could already own (Tally, Gen GST, Clear) each claim the two headline GSTR-1 checks: cancelled buyer GSTIN and bad HSN. They also claim the 2B and IMS work. AcctQAI's cancelled-GSTIN check is behind them: the README says the status is marked by hand (demo-firm README, GSTR-1 checker step), while Tally and Gen GST fetch it. The open question is not "do tools do this?" but "do they catch the exact silent-drop case CA1 described, and does the team actually run them?" That is a much narrower product.

---

## 1. Claim re-examination

### CL-04 Checker is local and uploads nothing
- **Cheapest check, run:** R1. Static scan finds no outgoing calls. It does store buyer GSTIN statuses in localStorage on the laptop. So "uploads nothing" holds on static reading; "stores nothing" would be false.
- **Assumptions:** ASM-045 (a firm can verify it), ASM-059 (local removes the privacy block), ASM-061 (survives moving into the app).
- **My view as the partner:** My IT person will not open a 1.6 MB HTML file [measured size] that arrived on WhatsApp. An HTML file runs scripts. "Local" only helps if it comes from a source I can check: a signed download from the website, a hash, or the code on GitHub.
- **Settles it:** a runtime test with the browser network tab open and the network off (Q-TF-07), and a published way to check the file is the one the owner built (Q-TF-17).

### CL-07 Checker not inside the app yet
- **Check:** demo-firm README says "a separate page, not yet inside AcctQAI (milestone 15 Dec)"; verdict milestone 15 Dec missed [claim]. Confirmed by the subject.
- **Assumptions:** ASM-061, ASM-041.
- **My view:** For a firm like mine, "inside the app" adds nothing. I already have one login for this: Clear. Moving it into the app matters to CA1, not to me.
- **Settles it:** whether firms that already pay for a filing tool would use the checker at all (Q-TF-01, Q-TF-16).

### CL-14 Plain-English and Hindi queries over ledgers
- **Check:** R2. The feature is hidden from customers since 21 Nov 2026 [measured]. The subject lists it under "Built and working today". A customer cannot reach it.
- **Assumptions:** ASM-049, ASM-043, and ASM-036 (computed, not generated).
- **My view:** An "ask your ledger in Hindi" feature makes me trust the numbers less, not more. It also sends masked text to an LLM provider (R3). Drop it from anything I see.
- **Settles it:** Q-TF-11, and the owner correcting the subject.

### CL-15 AWS Mumbai, masked before LLM, 90-day deletion
- **Check:** R3, R4. Hosting region not checked by me. LLM calls go to Groq (and Anthropic per the privacy page). Groq's processing location is [estimate, to verify]: I assume outside India. The playbook's answer "stored in India" (playbook L138) is about storage only; masked text still leaves.
- **Assumptions:** ASM-042, ASM-043, ASM-044.
- **My view:** My vendor checklist asks four things: where is data stored, who are your sub-processors, what certificate do you hold, and how do I get my data deleted today, not in 90 days. The subject answers one of four.
- **Settles it:** the owner writes the sub-processor list and a one-page data sheet (Q-TF-05, Q-TF-06).

### CL-22 Vendors asked to fix the upload problem; none did
- **Check:** T1, T3, T4. Tally, Gen GST and Clear each claim GSTIN status and HSN checks before upload. So either CA1's vendor is none of these, or the team does not use the feature, or these features miss the "silent drop then total mismatch" case.
- **Assumptions:** ASM-039, ASM-046.
- **Settles it:** ask CA1 which vendor, which version, and screenshot the feature they tried (Q-TF-18). Until then this claim is hearsay from one firm and contradicted on paper by three vendors' own pages.

### CL-23 CA1 objection: want everything in one tool
- **Check:** meeting notes 23 Nov: "everything" undefined [claim].
- **Assumptions:** ASM-041, ASM-048.
- **My view:** My "one tool" is the one that files. AcctQAI never files (owner decision). So to me it can never be "one tool". It can only be an add-on, and add-ons must plug into what I have.
- **Settles it:** Q-TF-03.

### CL-28 Pitch: one client's whole month in one place
- **Assumptions:** ASM-040, ASM-041, ASM-048.
- **My view:** My month for one client is: data from client, books, GSTR-1, IMS actions, 2B match, 3B, payment, follow-ups. AcctQAI covers checks on three of those and acts on none. Calling that "the whole month" sounds like marketing. Say what it is: "a second check before you file".
- **Settles it:** Q-TF-03 and Q-TF-16 ask which of the month's steps the firm would move out of its current tool. If none, the pitch is wrong for this segment.

### CL-29 Build option: checker inside app (one login)
- **Assumptions:** ASM-061 (local vs hosted conflict), ASM-042.
- **My view:** If "inside the app" means my client's sales data goes to the server, it loses the only property that made it safe for me. If it means browser-only processing behind a login, say so and prove it.
- **Settles it:** Q-TF-15.

### CL-34 (implicit) Bundle answers the one-tool objection
- **Check:** T5, T10. 2B vs books is free or bundled. The bundle's middle item is worth Rs 0 [estimate] to a firm that has Clear or Tally.
- **Assumptions:** ASM-040.
- **Settles it:** Q-TF-02.

### CL-36 (implicit) Firms will permit real data in a hosted app
- **Check:** T7 (the incumbent shows SOC 2 and ISO 27001), T13 (DPDP duties land about May 2027). AcctQAI has neither certificate and no written processor agreement that I can see.
- **Assumptions:** ASM-042, ASM-044, ASM-043.
- **My view:** For a pilot I would accept less than SOC 2: an NDA, a data processing letter naming sub-processors, a delete-on-request promise in writing, and one client only. For paid use across 400 clients, my clients' own vendor reviews would ask me what I use.
- **Settles it:** Q-TF-04, Q-TF-05.

### CL-41 (implicit) Existing tools do not catch these GSTR-1 errors
- **Check:** T1-T4 contradict it on paper. Not yet contradicted in practice: vendor pages are claims. Possible real gaps: (a) Tally's HSN check needs e-Invoice or e-Way Bill credentials (T2), so clients with neither may get no HSN check [estimate]; (b) Clear's help doc does not list an IGST vs CGST+SGST check (T4); (c) none of the pages claim to predict the exact rupee total the portal will drop.
- **Assumptions:** ASM-039, ASM-046.
- **Settles it:** a desk test: run the 8-client demo's GSTR-1 files through Gen GST's trial and Clear's trial (if a trial is available) and count which of the 34 planted problems each tool flags (Q-TF-01). This is the single most useful spike for my segment.

### CL-48 Client data never stored beyond analysis without consent
- **Check:** R3, R4. Privacy page keeps GL tables 90 days. No consent wording found in the upload flow. The checker keeps GSTIN statuses in localStorage. Engineering may access "anonymised telemetry".
- **Assumptions:** ASM-044.
- **My view:** A trust sentence that the product contradicts is worse than no sentence. If my associate reads the privacy page and finds 90 days, the whole data story is gone.
- **Settles it:** Q-TF-06.

---

## 2. Scenario walk: the WhatsApp forward

**Setup.** I am the GST partner. Between two client meetings, a CA friend forwards: "try this GST checking tool". I have 15 minutes. My firm runs Clear for filing, Tally at most clients, and a macro sheet for 2B exceptions [estimate of a typical metro firm; simulated].

| Min | What I do | What I find or think | Mark |
|---|---|---|---|
| 0-1 | Open the link on my phone | What exactly is forwarded: the website, the sample report, or the HTML file? The subject does not say what a forward contains | **UNDEFINED** |
| 1-3 | Look for price | Playbook says "free while I'm shaping it, later Rs 25-40k a year" [claim]; the subject has no price. "Free, early" tells me: not stable, not supported | **UNDEFINED** (C-4, C-5) |
| 3-4 | Look for who built it | A solo software engineer, not a CA. Honest, and I respect that. My worries: who picks up the phone on the 11th, and what happens to my data if the owner stops | **ADDS RISK** (Q-TF-12) |
| 4-6 | Look for data policy | AWS Mumbai, masked before LLM, 90 days [claim]. No certificate, no sub-processor list, no DPA. "AI" in the product. My IT will ask "Groq kya hai?" | **CONTRADICTED** by R3, R4 vs CL-48 |
| 6-7 | Compare in my head | "Clear already says 40+ pre-upload checks. Tally F6 validates party GSTIN. 2B match I already do." (T1, T4, T5) | **ADDS NOTHING** for 2B and GSTIN status |
| 7-12 | Try the demo | Is there a self-serve demo I can open on my phone? The demo account and production deploy are not verified [measured]. The checker is a desktop HTML file; I will not open an unknown HTML file on my office machine | **UNDEFINED / BLOCKED** (ASM-023 in the register) |
| 7-12 (if the owner demos live) | Watch the GSTR-1 checker on demo data | The one thing that might stop me: it names the exact bills the portal will drop and the rupee total, before upload. If Clear only says "GSTIN inactive" for one buyer, and this says "these 7 bills, Rs 3.4 lakh, will vanish and here is why", that is new. But on the demo, I have to mark cancelled buyers by hand. Tally fetches them | **POSSIBLE DIFFERENCE**, unproven vs incumbents; **BEHIND** on GSTIN status |
| 12-15 | Decide | Default: **ignore** [estimate, simulated]. Not because it is bad, but because nothing in it is a problem I have this week that my tools fail at | |

**What would turn ignore into trial (hypotheses to test):**
1. My GST manager had a total-mismatch fight on the 11th this month, and Clear did not tell them which bills.
2. The trial needs no data upload and no IT approval: a checker from a verifiable source that runs on Clear's or the portal's own JSON export.
3. It takes under 10 minutes to see the first result on a real file.

**If trial, week 1 must look like this to survive:**
- Day 1: loads three real GSTR-1 JSONs exported from our tool, no hand fixing (ASM-006 in the register).
- Day 1-3: flags at least one problem Clear did not flag, on a real file, and zero false flags. One false flag and my manager stops opening it.
- Day 3-5: the cancelled-GSTIN check does not need my staff to type statuses for 100+ buyers. If it does, Tally F6 is faster.
- Day 5-7: a second person in the firm runs it without the owner on the phone.
- Before the next 11th: someone runs it again without being told (the verdict's "use").

**What kills it:**
- Any request to upload a client ledger to the hosted app before trust exists.
- It repeats errors Clear already shows (noise), or a single wrong finding.
- It needs the owner present for every run (solo-founder bottleneck during the 11th and 20th).
- A price that looks like a second filing-tool subscription for a subset of what Gen GST claims to do for about Rs 5,000-7,000 [verified T11].
- The words "AI" or "Hindi chat" in the pitch.

**What the subject adds nothing on for my segment:** 2B vs books (T5, T10), IMS actions (T5, T8), GSTIN status (T1, T3). **Where it may genuinely differ:** predicting the dropped rupee total before upload; the late-filer "do not reject in IMS" advice (GSTHero claims supplier tracking, T8, so maybe not unique); duplicate payments (not a GST-tool feature at all, if the firm sees payment data); a client report under the firm's name.

**Would a free local checker plus a paid monthly checking service fit me better?** For my firm: the free local checker, yes, as a second opinion, if it beats Clear on the dropped-bill case. The paid "we run it for you" service, no: it means my client data going to one non-CA person, and I have staff for checking. That shape fits a small Tier-2 firm with no tool, not me. Honest suggestion: **my segment may be the wrong first customer.** The owner should test whether firms like mine are a distribution channel (they forward to smaller CA friends) rather than buyers (Q-TF-19).

**Price anchors in my head** [computed from claims and verified figures]:
- Playbook price Rs 25,000-40,000 per firm per year [claim] is 1.9x to 3.0x Tally Gold TSS of Rs 13,500 [computed: 25,000 / 13,500 = 1.85; 40,000 / 13,500 = 2.96].
- At 400 clients it is Rs 62.5 to Rs 100 per client per year [computed: 25,000 / 400; 40,000 / 400]. Per client, that is cheap. The price is not my objection. Vendor review, training and one more login are.
- Training: if 10 staff need 2 hours each, that is 20 staff-hours before any saving [estimate]. The tool must save more than that in its first month.

---

## 3. Questions

Every question is a hypothesis check. "Who" = owner | stakeholder interview | web check | spike.

### One per assumption in my area

**Q-TF-01 (ASM-039, CL-41, CL-22).** Run the 8-client demo GSTR-1 files through the trial of Gen GST and Clear (and Tally F6 if the owner has Tally): of the 34 planted problems [measured], how many does each tool flag before upload, and which ones only AcctQAI names? In interviews ask: "Aapka GST software upload se pehle cancelled buyer GSTIN aur galat HSN pakadta hai? Last time kya dikhaya tha?"
Why: if the incumbents catch 30 of 34, the lead feature is a commodity for any firm that already pays. Who: spike (owner, about half a day [estimate]) + stakeholder interview.

**Q-TF-02 (ASM-040, CL-34, CL-28).** "2B reconciliation abhi kis tool se karte ho? Kitna dete ho? Usme kya kami hai jo aap Excel mein bharte ho?"
Why: if the answer is "Clear / Tally, no gap", the bundle's middle item is worth nothing to this firm and the pitch should drop it. Who: stakeholder interview.

**Q-TF-03 (ASM-041, CL-23, CL-28).** "'Ek tool mein sab' bolte ho toh kaunse kaam? Filing, IMS, 3B, ITR, billing, client follow-up: list bataiye. Inme se kaunsa kaam aap apne filing software se bahar le jaane ko taiyaar ho?"
Why: if "one tool" includes filing, AcctQAI can never meet it, and the objection needs a different answer ("works on top of what you have"). Who: stakeholder interview.

**Q-TF-04 (ASM-042, CL-36).** "Client ka purchase ledger kisi naye online tool mein daalne se pehle aapko kya chahiye: NDA, data processing letter, SOC 2 / ISO, client ki permission, ya kuch nahi? Ek client ke liye pilot mein kam chalega?"
Why: separates "pilot-level trust" from "400-client trust"; tells the owner what to write before the next real-file ask. Who: stakeholder interview.

**Q-TF-05 (ASM-043, CL-15).** The owner lists every external service the app calls during an investigation (R3: Groq at least) and where each processes data. Then ask firms: "Naam aur amount hata kar text ek AI company ko jaata hai, jo India ke bahar ho sakti hai. Chalega?"
Why: the current residency answer ("stored in India") is true only for storage; a firm that finds out later will feel misled. Who: owner (list), web check (provider location), stakeholder interview (acceptability).

**Q-TF-06 (ASM-044, CL-48, CL-15).** Does the upload screen ask, in plain words, "we keep this for 90 days; delete now?" before upload, and can a firm delete one client's data today? R4 found no consent wording.
Why: the owner's own rule says no storage without explicit consent; the product keeps tables 90 days. Who: owner (UI walkthrough), spike if missing.

**Q-TF-07 (ASM-045, CL-04).** Run the checker with the network turned off, then with the browser network tab open, on a demo file; log every request. Also: does the page state that it keeps buyer GSTIN statuses in the browser, and how to clear them?
Why: static scan R1 is clean but not proof; localStorage means "nothing stored" is not true. Who: spike (owner, 15 minutes [estimate]).

**Q-TF-08 (ASM-046, CL-41).** "Tally mein GSTR-1 ke andar F6 se party GSTIN validate karte ho? HSN validate karne ke liye e-invoice / e-way bill login hai? Kahan fail hota hai?"
Why: Tally claims both checks (T1, T2). If firms use them, AcctQAI's GSTR-1 value shrinks to the cases Tally misses (for example clients without e-Invoice or e-Way Bill credentials, if that gap is real). Who: stakeholder interview + web check.

**Q-TF-09 (ASM-047).** After a real-file run, not before: "Ye check har mahine, poori firm ke liye: saal ka 5 hazaar, 15 hazaar, ya 30 hazaar: kaunsa theek, kaunsa bilkul nahi?" Log the exact words.
Why: the baselines disagree (Rs 25-40k vs Rs 15-30k [claim]) and the subject names no price; 15 Jan needs one. Who: stakeholder interview.

**Q-TF-10 (ASM-048).** "Abhi software pe saal ka kitna jaata hai: Tally, GST tool, ITR tool, Excel add-ins? Pichhle saal koi naya tool liya? Kisne approve kiya, kitne din lage?"
Why: tells the owner whether there is budget, who decides, and how long a "yes" takes against the 28 Feb verdict. Who: stakeholder interview.

**Q-TF-11 (ASM-049, CL-14).** Owner: either remove "Plain-English and Hindi queries" from the subject and pitch (it is hidden from customers, R2), or, if kept, ask after a demo: "Is mein se kaunsi cheez kaam ki lagi, kaunsi pe bharosa nahi?"
Why: a hidden feature listed as "built and working" is a claim the owner cannot show; an LLM feature can lower trust in computed numbers. Who: owner + stakeholder interview.

**Q-TF-12 (ASM-052).** The owner writes the monthly cash limit for tools and APIs until 28 Feb, and checks what automated GSTIN status lookup costs (GSP or API) [no figure; to check].
Why: incumbents fetch GSTIN status automatically (T1, T3); the checker cannot without paid access, so its cancelled-GSTIN check stays manual. Who: owner + web check.

**Q-TF-13 (ASM-059, CL-04).** "Ye checker aap khud apne laptop pe chalaoge, ya chahoge main saath baithun? Aapke IT wale kisi WhatsApp se aayi HTML file ko kholne denge?"
Why: if the firm still wants the owner present, or IT blocks local HTML files, "local = no privacy problem" does not unlock the real-file test. Who: stakeholder interview.

**Q-TF-14 (ASM-061, CL-29).** The owner decides in writing: does "checker inside the app" mean browser-only processing behind a login, with nothing sent to the server? Then test it as in Q-TF-07.
Why: "one login" and "uploads nothing" can both be true only one way; choose before building. Who: owner + spike.

**Q-TF-15 (ASM-065, CL-27).** At the first free run, say the future price out loud ("abhi free, baad mein saal ka X hoga") and write the reaction word for word.
Why: a free start with no price anchor makes the 15 Jan ask land as a surprise. Who: stakeholder interview.

### Extra questions for my segment

**Q-TF-16 (CL-28, ASM-040, ASM-041).** "Aapke current tool ne pichhle 3 mahine mein kaunsa GST error nahi pakda, jo baad mein portal ya notice se pata chala?"
Why: the only reason I add a tool is a named miss of my current tool. If the firm cannot name one, AcctQAI has no wedge here. Who: stakeholder interview.

**Q-TF-17 (CL-04, ASM-045).** Can the owner publish the checker so a firm can verify it: a download from the website with a hash, or the source code public? Ask firms: "Kya isse aapke IT ko bharosa hoga?"
Why: "local" only builds trust if the file is verifiable; a WhatsApp HTML file is a security red flag in a metro firm [estimate]. Who: owner + stakeholder interview.

**Q-TF-18 (CL-22, ASM-039, ASM-046).** Ask CA1: "Kis software vendor ko bola tha? Kaunsa version? Unhone kya jawab diya? Screenshot bhej sakte ho?"
Why: three vendors claim the feature on paper (T1, T3, T4). Knowing which one "could not" tells the owner whether the gap is real, a usage gap, or a version gap. Who: stakeholder interview (CA1).

**Q-TF-19 (segment).** Of the next 10 interviews, how many firms already pay for a GST tool with pre-upload validation (Clear, Gen GST, Tally with connected GST)? Score them separately from firms with no tool.
Why: if paying firms score low and tool-less Tier-2 firms score high, the owner should stop pitching metro firms and use them only for referrals. Who: owner (tracker column) + stakeholder interview.

**Q-TF-20 (CL-41).** Does the portal still silently drop lines and show only a total mismatch, or does its error report (generated about 10-20 minutes after upload, T12) name the bills? Ask a metro GST manager to show last month's error report.
Why: if the portal names the bills, the checker saves one 20-minute wait and one re-upload, not a bill-by-bill hunt. Who: stakeholder interview (see register Q-002, Q-003).

**Q-TF-21 (solo-founder risk).** "Ek akele banane wale ka tool use karne mein aapko kya darr hai? Kya chahiye: 11 tarikh ko phone uthane ki guarantee, data export, source code escrow?"
Why: continuity is the hidden objection; the local checker answers it (it keeps working offline), the hosted app does not. Who: stakeholder interview.

**Q-TF-22 (team training).** "Naya tool aaye toh team ko sikhane mein kitna time lagta hai? Kaun sikhata hai? Kitne log use karenge?" And owner: does the app support more than one user per firm today? R2 shows the team invite was removed.
Why: a 400-client firm has several users; a one-user product cannot become "used monthly" across the firm. Who: stakeholder interview + owner.

**Q-TF-23 (DPDP).** "Clients ne aapse kabhi pucha ki aap unka data kaunse software mein daalte ho? DPDP ke baad (approx May 2027, T13) aap vendors se kya likhwa ke loge?"
Why: if metro firms will soon ask every processor for a written agreement, the owner needs a short data processing letter before the first paid firm. Who: stakeholder interview + web check (exact date in the gazette).

**Q-TF-24 (price shape).** "Aap kaunsa model pasand karoge: (a) free checker, sirf aapke laptop pe; (b) saal ka fixed fee, poori firm; (c) per client per mahina; (d) hum aapke liye chalayein, per client fee?" Ask which one they would reject outright.
Why: tests the "free local checker plus paid monthly service" shape against what a firm with staff and tools actually prefers. Who: stakeholder interview.

**Q-TF-25 (export compatibility).** Can the checker read the GSTR-1 JSON that Clear and Gen GST export, not only the portal JSON and Tally XML? Test with one trial export each.
Why: a metro firm's GSTR-1 data lives in its filing tool; if the checker cannot read that export, there is no first run. Who: spike.

**Q-TF-26 (HSN master freshness).** The checker embeds an HSN master built on 22 Nov 2026 (`tools/gstr1-check/dist`, file date [measured]). How will a firm get updates when the portal list changes, and how does the page show its "as of" date?
Why: a stale HSN list produces false flags, and one false flag ends the trial. Who: owner.

---

**Count:** 15 assumption questions (ASM-039, 040, 041, 042, 043, 044, 045, 046, 047, 048, 049, 052, 059, 061, 065, each once) + 11 extras = 26 [computed: 15 + 11].

**Biggest single risk for my segment:** CL-41 is contradicted on paper by Tally, Gen GST and Clear's own pages (T1, T3, T4). Until Q-TF-01 (a half-day comparison on the demo files) and Q-TF-18 (which vendor CA1 asked) are answered, the owner should not pitch the GSTR-1 checker to any firm that already pays for a filing tool as something "nobody else does".
