# 60 Alternative direction: notice-reply evidence first

Strategist brief: argue the strongest honest case that the wedge is not the monthly GSTR-1 pre-check, but the high-stakes, high-fee moments: replies to ITC-mismatch notices (ASMT-10, DRC-01A, and the orders and appeals that follow) and, behind them, GSTR-9 Table 8. Then attack it.

Written 2026-12-16. Subject: `00_subject.md`. Register: `01_register.md`.

**Simulation warning.** Every "CA says" or "a firm wants" below is a SIMULATED persona speaking. It is a hypothesis to test in a real interview, never evidence. The only customer evidence is one interview (CA1). CA1 did not raise notices; the owner's own field note asked about them (field note question A) and got no answer yet.

**Number tags.** [measured] = measured facts given to the panel. [verified] = checked on the web, URL given. [computed] = arithmetic shown. [estimate] = a labelled guess. [claim] = from the subject or baseline, not verified.

**New assumption IDs.** Assumptions already in the register keep their ASM-0nn id. New ones raised here are numbered ASM-N01 onward and are proposed for the register; they are not in `01_register.md` yet.

---

## 0. The direction in one paragraph, and why it is not the current plan with a new label

The current plan sells a **calendar** product: every client, every month, before the 11th and after the 14th, "the whole month in one place". This direction sells an **event** product: when the department sends a client an ITC-mismatch notice about a past year, the firm gets an invoice-wise working of that year that explains the gap, as an annexure it can attach under its own name. The CA writes and signs the reply; the tool never drafts legal text.

| Dimension | Current plan ("whole month in one place") | This direction ("notice evidence first") |
|---|---|---|
| What triggers use | The filing calendar (11th, 14th) | A notice arriving, with a 30-day clock [verified N2] |
| Unit sold | A client-month, all clients | One notice, one client, one past year |
| Data period | The current month | A year 2-4 years back (FY 2022-23, FY 2023-24) [computed N5, N6] |
| Who pays the CA for it | Nobody separately; it is inside the monthly retainer | The client pays a separate fee per reply: ICAI's recommended minimum is Rs 15,000+ in a Class C city [verified N3] |
| Price shape | Annual subscription per firm | Per notice (with an optional annual cap) |
| Lead feature | GSTR-1 pre-check (local) | 2B vs books over 12 months with "when did the missing invoice finally appear" |
| What the firm feels if it skips the tool | Some re-uploads and Excel time | A demand with interest and penalty against its client, and a reply under its name that did not hold |

The two share an engine. They do not share a buyer moment, a price, a data period, a first question, or a failure mode. That is the test of "structurally different".

---

## 0.1 Facts checked for this file

| # | Fact | Tag | Source | Why it matters here |
|---|---|---|---|---|
| N1 | ASMT-10 is a scrutiny notice under Section 61 / Rule 99; the reply is ASMT-11; the officer either accepts (ASMT-12) or moves to audit or a demand under Section 73/74. A commonly listed trigger is ITC in GSTR-3B exceeding GSTR-2B. A weak ASMT-11 reply is later relied on in demand proceedings | [verified] | https://taxmann.com/post/blog/handling-of-scrutiny-of-returns-asmt-10-under-gst ; https://taxguru.in/goods-and-service-tax/form-asmt-10-scrutiny-escalates-gst-demand-notices.html | The reply quality decides whether it escalates. Evidence is the core of the reply |
| N2 | The ASMT-10 reply window is 30 days; sources differ on whether and how it can be extended (one says up to 15 more days) | [verified, sources disagree] | https://cleartax.in/s/gst-scrutiny-notice-reply ; https://www.freepressjournal.in/indore/gst-asmt-10-notices-raise-concern-over-varying-response-deadlines | There is a hard deadline. A firm must decide to use a tool within days, not weeks |
| N3 | ICAI's recommended minimum fee (2020 scale, not mandatory) for an adjudication / show-cause notice reply: Class A Rs 30,000+, Class B Rs 20,000+, Class C Rs 15,000+ | [verified] | https://studycafe.in/know-minimum-fee-recommended-by-icai-to-chartered-accountants-related-to-gst-registration-and-other-services-255380.html | The upper bound of what a client is told a reply is worth |
| N4 | One online consultant lists "GST notice reply" at Rs 5,000 per reply, with reconciliation work billed separately | [verified, one vendor's own price] | https://taxgarden.in/blog/gst-notice-reply-consultant-fees-india-2026 | Real Tier-2/3 prices may sit far below the ICAI scale. Also: reconciliation is a separately billable piece, which is the piece this direction sells |
| N5 | Section 73 (periods up to FY 2023-24): order within 3 years of the annual-return due date; SCN at least 3 months before that. Section 74A applies from FY 2024-25, SCN up to 42 months after the annual-return due date | [verified] | https://taxguru.in/goods-and-service-tax/gst-limitation-periods-section-73-74-74a-scns-orders-record-retention.html ; https://cleartax.in/s/section-74a-of-cgst-act | Sets which years are "live" for notices during the 74-day window |
| N6 | If the FY 2022-23 GSTR-9 due date was 31 Dec 2023 and FY 2023-24 was 31 Dec 2024 (both not re-checked for extensions), then FY 2022-23 Section 73 orders are due by 31 Dec 2026, and FY 2023-24 SCNs must issue by 30 Sep 2027, orders by 31 Dec 2027 | [computed] from N5; the two due dates are [estimate, to verify] | arithmetic: due date + 3 years; minus 3 months | December 2026 to February 2027 likely holds (a) FY 2022-23 orders and appeals, and (b) FY 2023-24 scrutiny and pre-SCN intimations. Not verified with any count |
| N7 | Records must be kept until 72 months from the annual-return due date | [verified] | same taxguru URL as N5 | Firms should still hold FY 2022-23 and FY 2023-24 books. Whether they hold them in a usable export is a separate question (ASM-N05) |
| N8 | DRC-01C (Rule 88D) is an automated intimation when 3B ITC exceeds 2B ITC beyond a system limit, reported as 20% and Rs 25 lakh (sources disagree on "and" vs "or"); reply in 7 days | [verified, sources disagree] | https://cleartax.in/s/rule-88d-cgst-itc-mismatch-gstr-2b-vs-gstr-3b ; https://www.aaptaxlaw.com/gst-online/gst-itc-mismatch-gstr-2b-vs-gstr-3b-drc-01c-drc-01b-rule-88d-88c.html | If both limits apply, small Tier-3 clients rarely receive DRC-01C. This direction should not lead with it |
| N9 | GSTR-9 for FY 2025-26 is due 31 Dec 2026, no extension notified as of early Dec 2026 per one source; the 30 Nov 2026 ITC cut-off has passed | [verified] | https://www.taxmann.com/post/blog/gstr-9-due-date ; https://www.taxscan.in/gst/gstr-9-deadline-for-fy-2025-26-falls-year-end-all-you-need-to-know-about-due-date-and-extension | GSTR-9 Table 8 is not a wedge for this verdict window (15 days left [computed F5 in register]) |
| N10 | Table 8A vs purchase register matching already exists in ClearTax (Clear GST), Gen GST (SAG Infotech), Masters India, KDK, and a free in-browser tool (CalcGuru) | [verified] | https://docs.cleartax.in/product-help-and-support/for-large-businesses/cleargst/reconciliation/gstr9-table-8a-vs-pr-matching ; https://blog.saginfotech.com/import-gstr-9-table-8a-data-2a-gen-gst-software ; https://docs.mastersindia.co/masters-india-gst-software/introduction/reconciliation/gstr-9-8a-vs-purchase-register-reconciliation ; https://www.kdksoftware.com/gstr-9-software/ ; https://calcguru.in/gstr-9-table-8a-reconciliation/ | GSTR-9 Table 8 as a standalone product is a commodity. It is the weakest half of this brief |
| N11 | TallyPrime exports GSTR-9 data and the comparison with the portal is done outside Tally in the offline tool; no line-by-line Table 8 vs 2B screen was found | [verified, absence not proven] | https://tallysolutions.com/gst/gstr-9-reconciliation-how-to-match-your-books-with-auto-populated-data/ | Tally-only firms may still do Table 8 by hand, consistent with CA1's 30-60 min [claim] |
| N12 | Notice tools already marketed: Vyapar TaxOne claims notice and order tracking and "annexures and mismatch workings" (the suvit.io notice article now redirects to taxone.vyapar.com, so a rebrand is likely but not confirmed); ClearTax markets notice management at scale (enterprise); Corpbiz and Enterslice sell notice software or CA-reviewed reply services; ICAI's own AI prompt library has a "Reply to GST notice for ITC mismatch" prompt | [verified] | https://taxone.vyapar.com/post/gst-notice-response ; https://corpbiz.io/gst-notice-management-software ; https://enterslice.com/gst-notice-management-software ; https://ai.icai.org/prompt_details.php?id=41 | Tracking is taken. Drafting is free (ICAI prompt, any LLM). Only the evidence working is open, and one incumbent already claims it |
| N13 | No public count of ASMT-10 or DRC-01A notices per year was found | [verified absence, one search] | search on CBIC / parliamentary data returned none | The volume per firm is unknown. This is the single biggest hole (ASM-N01) |

---

## 1. Who it is for and what they do today

### 1.1 The room (SIMULATED personas, first person, to be tested)

**Notice-heavy GST proprietor, Tier-2 (Indore or Rajkot type), 120 GST clients, 4 staff.** [simulated]
"Monthly returns my juniors can do asleep. What ruins a week is when four ASMT-10s land together for 2022-23. My senior sits with the portal, downloads twelve months of 2A and 2B one by one, exports the purchase register from the client's Tally, and does VLOOKUP until midnight. Half the gap is suppliers who filed late, so the credit came in the next month's 2B. Proving that is pure data work. I charge the client for the reply. I do not charge enough for the data hunt, because the client thinks I am just writing a letter."

**Young CA doing notices and appeals, often as outsourced work for other CA firms, metro or Tier-2.** [simulated]
"Other firms send me their clients' notices because they do not have the time. I get the notice, a Tally backup if I am lucky, and a pile of Excel if I am not. Law takes me an hour. Rebuilding which invoice was in which 2B takes me a day. If your thing gave me that annexure in an hour, I would pay per notice, today, from my fee. I would not pay a yearly subscription for monthly checks; I do not do monthly returns."

**Small GST-heavy firm, Tier-3 (Gujarati-speaking), 60 clients, 2 staff.** [simulated, adversarial]
"Notices? Maybe five or six a year. I reply from my own Excel, and the officer mostly wants the 3B vs 2B table. I charge three to five thousand. A tool that costs a thousand per notice takes a quarter of my fee. And I am not sending a client's three-year-old books to an engineer I met on WhatsApp while the department is looking at that client."

**Mid-size multi-partner firm, audit + GST.** [simulated, adversarial]
"We have a person for notices. We use our GST software's reconciliation and Excel. What would interest me is not a notice tool. It is: before GSTR-9, tell me which clients will get an ASMT-10 next year, and why. That is the same engine pointed forward."

### 1.2 What they do today, concretely (each line is a hypothesis to measure)

| Step in one ITC-mismatch notice | Who | Tool | Time | Tag |
|---|---|---|---|---|
| Read notice, identify the year and the gap figure | Partner | Portal | 15-30 min | [estimate] |
| Download 12 months of GSTR-2B (and 2A) for the year | Senior / article | GST portal, month by month | 30-90 min | [estimate] |
| Get the year's purchase register from the client's Tally (often the client's machine, sometimes an old company file) | Senior, client's accountant | Tally | 30 min to days of chasing | [estimate] |
| Match invoice by invoice; mark "in later 2B", "never filed", "in 2B not in books", "blocked 17(5)", "entered twice" | Senior | Excel VLOOKUP / pivot, or a GST tool if the client was on it then | 2-8 hours | [estimate] |
| Chase the client for missing bills and supplier proofs | Senior | WhatsApp, phone | Days, elapsed | [estimate] |
| Write ASMT-11 / DRC-01A reply with annexures | Partner | Word | 1-2 hours | [estimate] |

[computed, from the estimates above] Data work (rows 2-4) is about 3-10.5 hours per notice versus 1-2.5 hours of partner writing (rows 1 and 6). If even the low end holds, the data hunt is most of the hours. This is exactly what the owner's field note question A asks, and it is unanswered.

### 1.3 Who it is NOT for

- Firms whose clients get fewer than about 5 ITC-mismatch notices a year in total [estimate threshold]. They will not adopt a tool for it.
- Clients over the DRC-01C limits [verified N8]: they are bigger and more likely to sit with mid or large firms already paying for Clear-type tools [estimate].
- Anyone who wants the reply drafted. Notice-reply services (Corpbiz, Enterslice [verified N12]) sell to businesses directly; that competes with CAs and breaks the owner's positioning rule.

---

## 2. The offer in one sentence, and its price

**Offer:** "When a client gets an ITC-mismatch notice, send the notice period's books and 2B files and in 48 hours you get the invoice-wise working that explains the gap (which supplier filed late and in which later month the bill appeared, which never filed, which bills are in 2B but not in your books), as an Excel and PDF annexure under your firm's name; you check it, you write and sign the reply."

**Price, as a hypothesis to say out loud, not a decision:**
- Rs 999 per notice-year working [estimate]. First 2 free during the test window.
- Optional: Rs 7,999 per firm per year for unlimited workings [estimate].

**The arithmetic behind the price.**
- Against the ICAI Class C minimum of Rs 15,000 per reply [verified N3]: Rs 999 is 999 / 15,000 = 6.7% of the fee [computed].
- Against a Rs 5,000 market reply [verified N4, one vendor]: Rs 999 is 999 / 5,000 = 20% of the fee [computed]. That is near the "2x saving" line where the pain log says the tool is not worth it (pain-log L50-52). This is the price risk in one number.
- Against senior staff time: if data work is 3-10.5 hours [computed above from estimates] and a senior's time costs Rs 200-400 per hour to the firm [estimate], the saved cost is Rs 600-4,200 per notice [computed: 3 x 200 = 600; 10.5 x 400 = 4,200]. At the low end the tool costs more than it saves. The case rests on the high end and on the deadline, not on average hours.
- Against the verdict: "pay" counts even Rs 500 [claim, verdict L22]. A per-notice price creates a natural payment event inside 74 days. A subscription asked for on 15 Jan does not.

**Not offered:** no findings guarantee and no fee tied to the demand amount reduced. That would be a contingent fee from the CA's side and is barred (playbook L12-15). The price is per working, flat, regardless of outcome.

---

## 3. Why this owner can win it, and why incumbents will not simply add it

Honest first: **incumbents can add it, and one already claims part of it** (Vyapar TaxOne "annexures and mismatch workings" [verified N12]). The code is not a moat (COMPLETE-IDEA §7). The case below is about where the owner can get in first and cheaply, not about a defensible wall.

| Reason this owner could win | Evidence | Strength |
|---|---|---|
| The firm usually was not on any GST tool for that client in FY 2022-23. Subscription tools reconcile data that was synced into them at the time; for an old year the firm must re-import anyway. AcctQAI works from files the firm already has (Tally export + portal 2B downloads), with no client login and no GSP | Design of the existing engine (`reconcileGlGstr2B` on uploaded GL + 2B) [claim]; incumbent behaviour on old years is [estimate] | Medium, untested (ASM-N06) |
| The "filed late, appeared in a later 2B" category is already a computed concept in the engine (habitual-late-filer profiles, GST-ITC-006). It is the most common legitimate explanation in ITC-mismatch replies [verified N1, forum guidance cited there] | Code: `gst-vendor-itc.ts` `buildFilingProfiles`, `isLikelyLateNotMissing` | Medium: needs a forward-looking version (section 4) |
| Evidence is materialised and deterministic (CLAUDE.md principle 6). "Run it twice, same annexure to the rupee" is exactly what a reply in front of an officer needs | Engine design; 60 findings, none without a planted cause [measured] | Medium on generated data; unknown on real data (ASM-030) |
| Per-notice price fits a Tier-2/3 proprietor who will not buy another annual suite (CA1's "why pay different subscriptions" [claim]) | CA1 objection, one firm | Weak: one firm, about subscriptions in general |
| The owner can run it by hand (concierge) because each notice is one client and one year, not 100 clients every month | Owner's hours [unknown, ASM-050] | Medium |
| Drafting is commoditised by free LLMs and ICAI's own prompt [verified N12], so the CA keeps the reply and the tool stays "the CA's tool" | Positioning rule | Strong fit with positioning; zero moat |

Why incumbents might not bother soon [estimate, adversarial]: Clear-type tools sell to enterprises and mid firms, where notices are handled with their synced data; Tally sells the current year's books, not past-year forensics; Excel macros and freelance reconcilers are the real competitor. Why they might: it is one report on data they already parse. **A competitor adding this in a quarter is plausible.** Speed and relationships are the only edge.

---

## 4. What carries over from measured work, and what must be built

### 4.1 Carry-over

| Built piece | Measured or claimed status | Use in this direction | Change needed |
|---|---|---|---|
| GL vs 2B reconciliation per client per period (`reconcileGlGstr2B`, period start/end) | 18/18 checkable planted problems, 60 findings, none without a planted cause, generated data [measured] | Core of the annexure, run for each of 12 months | Year scope: run 12 periods and roll up |
| Late-filer history (`getTrailingRows(6)`, filing profiles, "expected next period") | Planted late filer caught [claim, README] | The "appeared in a later 2B" explanation | Must look **forward** (later months), not only back. For a past year both exist |
| Evidence rows materialised in findings | Design (principle 6) | Rows become the annexure | Excel export by category, with month of appearance |
| Health Check PDF under firm name | Built [claim] | Cover sheet of the annexure | Rewording for an officer, not a client |
| "In 2B, not in books" relabel after CA1 | Built [claim] | One reply category | None |
| Duplicate payment detection | Inside 18/18 [measured] | Mostly irrelevant to notices | None |
| GSTR-1 checker (local) | 34/34, 0 false flags, generated [measured] | Only for output-side notices (GSTR-1 vs 3B, DRC-01B) | Out of scope for the first test |
| Masking before LLM, 90-day deletion | Design [claim] | Fits: export the annexure, then delete | Per-notice consent wording (ASM-044) |

### 4.2 The two known gaps sit exactly on this path

- **Section 17(5) blocked credit: 2 planted, 0 caught [measured].** In a monthly pre-check this is a footnote. In a notice reply it can be the officer's point. An annexure that says "explained" while blocked credit sits in the books is worse than no annexure (ASM-032).
- **A bill entered twice is shown only as a month total, not named [measured].** "Books ITC higher than 2B" is the notice's own allegation; a double-entered purchase is one of its plainest causes. The tool must name it here.

### 4.3 Build list, if the concierge test passes (not before)

| # | Piece | Build-days [estimate] |
|---|---|---|
| B1 | Year-scope run: 12 monthly 2Bs + full-year GL for one client, forward lookup "appeared in which later 2B, or never" | 3-4 |
| B2 | Parse the real portal 2B and 2A downloads for past periods (JSON and Excel as the portal gives them) | 2-4 |
| B3 | Enter 12 months of 3B ITC figures and show 3B vs 2B vs books per month | 2 |
| B4 | Annexure export: Excel and PDF, invoice-wise, by category, firm letterhead | 2-3 |
| B5 | Attach 2B to a specific client in the UI (the known bug, register ASM-022) | 2-3 |
| B6 | 17(5) review list from ledger heads (food, club, motor vehicle and similar), labelled "for CA review", never "blocked" | 2 |
| B7 | Name a bill entered twice (same supplier, number, amount) | 1-2 |
| | **Total** | **14-20 build-days** [computed: low 3+2+2+2+2+2+1 = 14; high 4+4+2+3+3+2+2 = 20] |

At full time (5 build-days a week) that is about 3-4 weeks [computed: 14/5 = 2.8, 20/5 = 4]. The owner has limited weekly hours; at 2 build-days a week [estimate] it is 7-10 weeks [computed: 14/2 = 7, 20/2 = 10], which is the whole 10.6-week window [computed F4]. **So nothing is built before 28 Feb unless the concierge test passes by mid-January, and even then only B1, B4 and B7 (6-9 days [computed: 3+2+1 = 6; 4+3+2 = 9]).** Everything else is done by hand with the existing loader script, which already attaches 2B per client (README L66-67).

---

## 5. Assumptions this rests on, each with a question and the cheapest test

Adversarial by design. LB = load-bearing.

| ID | Assumption | LB | Evidence now | What breaks if false | Question (usable as-is) | Cheapest test |
|---|---|---|---|---|---|---|
| ASM-N01 | A GST-heavy Tier-2/3 firm handles enough ITC-mismatch notices (ASMT-10, DRC-01A, SCN, appeals) to care: 10+ a year [estimate threshold] | yes | None. No public count [verified absence N13]. CA1 never mentioned notices | The direction has no volume. It becomes a once-a-quarter favour | Q-N01: "Pichhle 12 mahine mein aapke clients ko kitne GST notices aaye? Inme se kitne ITC mismatch (3B vs 2B) wale?" | Ask in the next 5 conversations, plus a one-line WhatsApp to the existing contacts. Count, do not interpret |
| ASM-N02 | In a notice reply, finding and matching old data takes most of the hours, not the law (field note question A) | yes | None. Hypothesis only. N4 shows reconciliation is billed separately by one vendor, which is suggestive, not proof | The tool saves the small part of the job | Q-N02: "Last notice reply mein kitna time purana data dhoondhne aur milane mein gaya, kitna likhne mein?" (last real notice, minutes) | Same conversations; also re-send field note question A to its recipient |
| ASM-N03 | The firm or its client is paid well per reply, so Rs 999 per working is small | yes | ICAI scale Rs 15,000+ Class C [verified N3]; one vendor Rs 5,000 [verified N4]; real Tier-3 fees unknown | At Rs 3,000-5,000 per reply the tool takes 20-33% of the fee [computed: 999/5,000 = 20%; 999/3,000 = 33%] and is refused | Q-N03: "Ek ASMT-10 ya DRC-01A reply ka client se kitna lete ho? Reconciliation alag se?" | Ask; log the number and whether reconciliation is billed separately |
| ASM-N04 | The firm will hand a client's data to an outsider while that client is under active scrutiny | yes | None. Playbook's opening ask avoided client data on purpose (L36). Register ASM-042, ASM-037 | This is more sensitive than a monthly check. If refused, only the closed-notice test (section 6) is possible, and nothing gets used | Q-N04: "Jis client pe notice chal raha hai, uska data bahar dikhane mein kya dikkat hai? Purana, band ho chuka notice dikhane mein?" | Ask for a **closed** notice first (already replied, already decided). Log yes/no |
| ASM-N05 | The firm can still produce a usable year export (Tally purchase register, 12 months of 2B) for FY 2022-23 / 2023-24 | yes | Records must be kept 72 months [verified N7]; usable form unknown | Weeks lost to data chasing that the tool cannot shorten | Q-N05: "2022-23 ka Tally data aur 2B aaj aapke paas hai, ya client se mangna padega? Kitne din lagte hain?" | Ask; then ask the first willing firm to actually export one year and time it |
| ASM-N06 | Incumbent tools do not already give this working for an old year the client was not on the tool for | yes | Vyapar TaxOne claims "annexures and mismatch workings" [verified N12]; Table 8A vs PR is widespread [verified N10] | It is a commodity, like the 2B reconciliation the playbook already warned about (rule 2) | Q-N06: "Notice ke liye reconciliation aap kis software se karte ho? Jo client us saal us software pe nahi tha, uska kya karte ho?" | Ask; plus a 30-minute desk read of 3 vendors' notice pages |
| ASM-N07 | "Supplier filed late, credit appeared in a later 2B" is a large share of real ITC-mismatch gaps | yes | Forum guidance names it as a common explanation [verified N1 source]; share unknown | The engine's strongest category explains little; the rest is 17(5), rate, RCM, POS, which it does not do | Q-N07: "Pichhle notice mein jo difference tha, uske reason kya the? Late filing, blocked credit, galat GSTIN, ya kuch aur? Roughly kitna kis mein?" | The closed-notice test: classify a real gap and compute the share |
| ASM-030 | Findings correct on generated data are correct on real books | yes | Generated only [measured] | A wrong rupee figure in a reply to an officer, under the CA's name | Q-030 (register) | Closed-notice test: compare the owner's working with the reply the CA actually filed |
| ASM-051 | The owner, not a CA, can verify a working before a CA sees it | yes | None | In notices the cost of an error is a demand against a real client, not a re-upload | Q-051 (register) | First 2 workings checked line by line by a friendly CA; count corrections |
| ASM-032 | Missing 17(5) does not undermine the working | yes here (no in the register) | 0/2 [measured] | The annexure "explains" a gap that blocked credit actually causes | Q-032 (register), plus: "Notice ke difference mein 17(5) kitni baar nikla?" | Closed-notice test |
| ASM-033 | A bill entered twice can stay as a month total | yes here | Not named [measured] | The plainest cause of "books higher than 2B" is invisible | Q-033 (register) | Owner states whether the planted case is in the 18/18 |
| ASM-N08 | A per-notice payment is easier to get by 28 Feb than a subscription | no | Verdict counts any amount [claim]; CA1 dislikes more subscriptions [claim] | Revenue stays zero either way | Q-N08: "Agar ye kaam har notice pe Rs 999 mein ho jaaye, ya saal ka ek price ho: kaunsa theek lagega?" | Say both prices out loud after the first working; log the words (as register Q-065) |
| ASM-N09 | Notice workload falls inside 16 Dec 2026 to 28 Feb 2027 (FY 2022-23 orders and appeals; FY 2023-24 scrutiny) | yes | [computed N6] from the statute; due-date extensions not checked; no notice counts | The window has a lull; no live notices to test on | Q-N09: "Abhi is waqt kitne notices pending hain, kis saal ke, aur reply kab tak?" | Ask; count live notices with a deadline before 28 Feb |
| ASM-N10 | A tool for disputes fits "the CA's tool, never replaces the CA" | no | Positioning rule; reply services sell direct to businesses [verified N12] | If the firm sees a "notice reply" tool as a competitor to its own service, it distrusts it | Q-N10: "Agar koi tool sirf annexure de, reply aap likho: theek hai? Kya cheez bilkul nahi chahiye?" | Ask; note any reaction to the word "notice" |
| ASM-064 | Interviews count toward the verdict | no | The verdict row uses only payers and monthly users [claim, verdict L15-21] | This direction wins on paying, loses on monthly use (section 8) | Q-064 (register) | Owner confirms in writing |
| ASM-N11 | The pain-log scale (hours per client per month) can score notices fairly against GSTR-1, as verdict rule 4 requires for any new direction | yes | It cannot: notices are per notice, not per client-month | The direction is either blocked by a scale that cannot see it, or let in by bending the rule | Q-N11: owner decides in writing, before the next interview, how a notice pain scores: (notices per year) x (hours of data work per notice) as the "hours lost" column | Owner adds a dated note to the verdict file (rule 5) |
| ASM-050 | The owner has the hours to concierge notices and keep interviewing | yes | Unknown | A notice has a 30-day clock; a late working from the owner hurts a real client | Q-050 (register) | Owner commits a turnaround (48 hours) only if hours allow; otherwise closed notices only |

**Count:** 17 assumptions in this direction [computed: 11 new (ASM-N01 to N11) + 6 from the register (030, 032, 033, 050, 051, 064) = 17], each with a question. **14 load-bearing** [computed: N01-N07 = 7, + N09, N11 = 2, + 030, 032, 033, 050, 051 = 5; 7 + 2 + 5 = 14]. Not load-bearing: N08, N10, 064.

---

## 6. The first 30 days without building anything (16 Dec 2026 to 15 Jan 2027)

The rule held: no new code. Only conversations, the existing engine and loader script, Excel by hand, and the owner's time. GSTR-9 is due 31 Dec [verified N9], so CAs are busiest now; no meeting asks before 1 Jan.

**Week 1 (16-22 Dec): ask, do not meet.**
- One WhatsApp line to every CA contact already in the pipeline and to CA1, with no pitch: "Ek sawaal, jawab ek line ka: pichhle 12 mahine mein aapke clients ko kitne GST notices aaye, aur reply mein sabse zyada time kis cheez mein gaya?" Count replies and numbers (ASM-N01, N02).
- Re-send field note question A to its recipient: it is the same question, already asked in public form.
- Owner writes the dated note required by verdict rule 5 and rule 4: how a notice pain will be scored against GSTR-1 (ASM-N11). Without this, the direction is not allowed by the owner's own rules.

**Week 2 (23-31 Dec): desk work, no asks.**
- Read 3 incumbent notice pages and one product demo video for each (ASM-N06). Write down, in one table, whether each does: old-year import without the client being on the tool; forward "appeared later" lookup; invoice annexure export.
- Using the demo practice, run the existing engine month by month with the loader script and assemble a 12-month "explain the gap" annexure **by hand in Excel**. This is a mock-up from existing output, not new code. It is what the CA will be shown.
- Write down the answer to register Q-033: is the double-entered bill counted in the 18/18 or not.

**Week 3 (1-7 Jan): the closed-notice ask.**
- Ask 5 firms for **one already-replied, already-decided notice** (any outcome), with the books and 2B they used, scrubbed if they wish. Closed notices remove the deadline risk and most of the confidentiality pressure, and they come with an answer key: the reply the CA actually filed.
- Interview questions in each conversation: Q-N01, Q-N02, Q-N03, Q-N05, Q-N06, Q-N09, plus the register's Q-001 (GSTR-1) so both pains are scored in the same conversation, as rule 4 requires.

**Week 4 (8-15 Jan): run one closed notice, by hand.**
- Owner runs the existing engine on the closed notice's year with the loader script, builds the annexure by hand, and compares it line by line with what the CA filed. Record: share of the gap explained, categories, errors, owner hours (ASM-030, N07, 051, 050).
- If a firm offers a **live** notice: accept only if a CA in that firm checks every line, the owner can commit 48 hours, and the client's consent is in writing. Otherwise decline. A missed deadline on a real dispute is not a recoverable mistake.
- Say the price out loud on the first working: "Rs 999 per notice later, first two free now." Log the reaction word for word (ASM-N08, N03).

**Gate on 15 Jan (the verdict file's money-ask date).** Continue this direction only if all three hold:
1. At least 3 of the firms asked report 10+ ITC-mismatch notices in the last 12 months [threshold, estimate].
2. At least 2 firms say data work is over half the hours of a reply, on their last real notice.
3. The closed-notice working explained at least 60% of the gap by rupee value [threshold, estimate], with no figure the CA called wrong.

If 1 fails: stop. If 1 holds and 2 or 3 fails: fold the questions into the current plan and stop the direction.

---

## 7. How it fails, with a kill signal each

| # | Failure | Kill signal (observable, dated) |
|---|---|---|
| K1 | **Too few notices per firm.** The pain is real but rare, like a fire extinguisher | By 15 Jan, fewer than 3 firms report 10+ ITC-mismatch notices a year [threshold estimate]; or the median answer is under 5 |
| K2 | **The law is the work, not the data.** Officers want a 3B vs 2B table that the CA already makes in 20 minutes | 2 of the first 3 firms put data work under a third of reply time on their last notice |
| K3 | **Nobody shares data under scrutiny.** Even closed notices are refused | 0 of 5 firms share a closed notice by 15 Jan |
| K4 | **The engine explains too little of a real gap.** Real gaps are 17(5), RCM, rate and place-of-supply issues the engine does not do (17(5) is 0/2 [measured]) | Closed-notice working explains under 60% of the rupee gap, or the CA finds one wrong figure in it |
| K5 | **It is already in their software.** Vyapar TaxOne or the firm's GST tool already makes the old-year annexure | 2 or more firms show the same output from a tool they already pay for |
| K6 | **Price is a large share of a small fee.** Tier-3 replies are billed at Rs 3,000-5,000 [N4 suggests this range exists] | Median reply fee reported under Rs 5,000, and no firm accepts Rs 999 when said out loud |
| K7 | **Not "monthly", so the verdict cannot see it.** A firm that uses it on one notice does not "run it twice without being asked" | By 31 Jan, 0 firms have used it on a second notice without a prompt |
| K8 | **A wrong working reaches an officer.** One error under a CA's name in a live dispute ends the relationship and the referral chain | Any live-notice working with an error found after the CA filed it. Stop live work at once; closed notices only |
| K9 | **The owner cannot keep a 48-hour turnaround** alongside interviews | Any working delivered after 72 hours, or 2 consecutive weeks with no interview because of notice work (verdict rule 2) |
| K10 | **It is the owner's idea-hopping again** (COMPLETE-IDEA §11.5) | The owner starts any of B1-B7 before the 15 Jan gate passes |

The two most likely failures, in this strategist's own judgement [estimate]: K1 (volume per small firm is low and lumpy) and K7 (the verdict's definition of "use" is built for a monthly product).

---

## 8. Head to head with the current plan on the 28 Feb verdict counts

All cells are [estimate] judgements of direction, not forecasts. Neither plan has data behind its numbers. The point is which way each count leans and why.

| Verdict count | Current plan: "whole month in one place" | This direction: notice evidence first | Leans to |
|---|---|---|---|
| Interviews done | Asks about the monthly workflow; CA1 responded. December is GSTR-9 season, so both suffer | "How many notices are pending?" is a concrete, emotional question with a number for an answer [hypothesis]. Same December problem | Even; notices possibly easier to get a reply to (test: reply rate to the week-1 line) |
| Firms with a real file tested | The local GSTR-1 checker needs no data handover (strong). The hosted 2B check needs it (weak) | Closed notices: data is old and the case is decided (medium). Live notices: highest sensitivity (weak) | Current plan, because of the local checker |
| Firms using it monthly ("ran it twice on real data without being asked") | Built for it, if the monthly pain is real. Register flags QRMP and quarterly risk (ASM-060) | Structurally weak: notices are lumpy. Only firms with 2+ notices in the window count | Current plan, clearly |
| Firms paying | A subscription asked for on 15 Jan, after 0-2 months of use, against "why another subscription" [claim] | A per-notice price at a deadline, where the client already pays the CA a separate fee [verified N3, N4] | This direction, if K1 and K6 do not fire |
| Verdict row reachable | Row 2 ("5+ firms use it monthly") is the plan's realistic route | Row 1 or 2 only through "1-2 pay" or "3+ pay"; the "5+ monthly users" route is close to closed | Different routes, not a better route |

**Plain reading.** This direction trades the verdict's usage count for its payment count. The verdict rule says 3+ payers is the only "thesis holds" row; this direction aims straight at it, and gives up the monthly-use consolation row. That is a real bet, not a free upgrade. It also conflicts with verdict rule 4 unless the owner first defines a fair score for notice pain (ASM-N11).

**What a combined path would look like, and why this file does not recommend it yet.** Keep the current plan's interviews, and add 3 notice questions (Q-N01, N02, N03) and the closed-notice ask to every conversation. Cost: about 5 minutes per interview [estimate] and no code. That keeps both doors open until 15 Jan and lets the pain log, not this panel, decide. It is cheaper than either plan alone. It is also exactly the "current plan with a new label" this brief was told not to be, so it is offered only as the cheapest way to run the test above, not as the direction.

---

## 9. Questions for the owner (answer before any of this is used)

1. Q-N11: How will notice pain be scored against GSTR-1 in the pain log, so verdict rule 4 can be applied honestly? Write it as a dated note.
2. Q-033: Is the "bill entered twice" planted case counted in the 18/18 or not?
3. Q-050: How many hours a week can go to hand-run workings, and can a 48-hour turnaround be promised at all?
4. Q-N04 (owner's side): Is the owner willing to touch data for a client under live scrutiny, with written client consent, or only closed notices? Decide before a firm offers.
5. Q-064: Confirm which counts decide the 28 Feb row. If only payers and monthly users, say whether a per-notice payer counts the same as a subscriber (it should, by the "even Rs 500" rule).
6. Is there one CA the owner trusts to check the first 2 workings line by line, unpaid or paid? Without one, live notices are off the table (ASM-051).
