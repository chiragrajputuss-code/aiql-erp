# 80 · Independent verification of the market-research team files

Verifier date: 2026-12-16. Role: independent fact-checker. I did not do the research.
Files checked: `10_forums.md`, `20_social.md`, `30_tools.md`, `40_regulatory.md`, `50_practice.md`, `60_changes.md`.

---

## 1. Method

- I read all six files in full. Then I picked the quotes and figures that the strongest pains rest on, plus every hour figure, membership figure and fee figure that a later synthesis is likely to reuse.
- **77 quote or figure items, at 52 distinct URLs**, were re-checked. Each URL was re-opened with WebFetch. Five PDFs came back as binary (both BCAS letters, APTPCA, Khaitan ERGO, TPAA, the CBIC note, the EIRC roundtable notes and the ACCA report). I extracted their text locally with `pdftotext` and searched for each quoted phrase.
- **X (Twitter) posts could not be checked.** `x.com` returns HTTP 402 to the fetch tool, and exact-phrase web searches for 3 of the X quotes returned no match. So every X quote stays at the "snippet" level the social team already reported.
- Status codes:
  - **CONFIRMED**: the words are at the URL, with the speaker and date as stated (curly or straight apostrophes ignored).
  - **CONFIRMED-PARAPHRASE**: the meaning is at the URL, but the words inside the quote marks differ.
  - **NOT FOUND**: the quoted words or figure are not at the cited URL.
  - **URL DEAD**: none found.
  - **BLOCKED**: the page could not be read.
- Where a check relies on my own knowledge of GST law rather than a re-fetched page, I say so.

---

## 2. Result in one line

**77 items checked: 65 CONFIRMED, 6 CONFIRMED-PARAPHRASE, 2 NOT FOUND, 0 URL DEAD, 4 BLOCKED (all X).**
No invented quote and no dead link turned up. The real problems are elsewhere:
- **Who is speaking.** Some speakers are mislabelled, and one hypothetical case study is treated as testimony.
- **Distinctness.** One BCAS ask, one CA influencer and one forum consultant are each counted several times.
- **A few numbers** are wrong or incomplete (section 5).

---

## 3. Quote-by-quote results

### Team 10 (forums)
| # | Item | URL | Status | Note |
|---|---|---|---|---|
| 1 | "SALES/25-26/1", "6-day IMS window", "brutal" | caclubindia forum 615597 | CONFIRMED | OP Raju Tambe, 3 Jul 2026, no role shown |
| 2 | "cannot edit it manually in GSTR-3B anymore", "1-2 month lag" | 615597 | CONFIRMED | Tax Garden (tax consultant), 7 Jul 2026 |
| 3 | "Manual matching takes 3-5 hours for a medium business." + "Follow up with supplier before the 20th…" + "50+ vendors" | forum 615624 | CONFIRMED | Tax Garden, 14 Jul 2026. **The reply ends in a sales pitch for its managed GST service.** |
| 4 | "I do not know if this is an advanced scam" | 615624 | CONFIRMED | Aashok Kumar Sharma (finance/compliance consultant), 8 Jul 2026 |
| 5 | "I got a lot of work related to reconciliation…" / "4 months of work" | forum 612741 | CONFIRMED | Sahil Nagpal, CA Final student in articleship, 18 May 2025 |
| 6 | "non-generation of GSTR-2B for the first two months…" / "absence of automated tools…" | caclubindia article 52790 | CONFIRMED | CA Manoj Gupta, partner, 12+ yrs, 26 Nov 2024 |
| 7 | KSCAA headings "No Government Utility for Bulk Actions", "Over-Reliance on Third-Party Software", "double reversal" | taxguru KSCAA IMS representation | CONFIRMED | Letter 28 Jun 2025, published 29 Jul 2025 |
| 8 | "restricts taxpayers to just three options…" / "dependency on suppliers…" | caclubindia news 24378 | CONFIRMED | MPTLBA president, not named on page |
| 9 | BCAS: "Eligible ITC missing from GSTR-2B … has no remedy within the return", "hard to compute", "Rs. 18,000 tax carries about Rs. 275 interest" | taxguru BCAS PDF, 30 Nov 2026 | CONFIRMED | Via pdftotext. BCAS states "more than 11,500 members" |
| 10 | BCAS: ₹10 lakh / ₹1.8 lakh example, "A cannot correct it", "Seven days is short…", "No time limits for objection or hearing…" | same | CONFIRMED | |
| 11 | "takes 5-20 hours monthly" | forum 614669 | CONFIRMED | OP Anandhu Vijayan, 30 Dec 2025, not a CA. No reply confirms the figure. A reply challenges the survey's anonymity (supports team 30's surprise #2) |
| 12 | "During August 2026, the GST Department issued notices covering multiple financial years" + data chain | taxguru, CA Varun Gupta | CONFIRMED | CA in practice, Delhi, 1 Sep 2026. The page has two versions of this sentence; team 50's version ("a significant number of notices covering different financial years") is also on the page |
| 13 | Reader: "surge in ASMT-10 notices" / "DRC-03 … fastest resolution path" | same | CONFIRMED | Srinivasa Reddy Maram, 4 Sep 2026. **The same reader is also the commenter in item 17** |
| 14 | "This is a full-scale accounts audit — not a return filing", "comparing two columns…", "six separate data sources…" | taxguru GSTR-9 crisis | CONFIRMED | S Prasad, Mysuru, 20 May 2026. **The profile says "Graduate", not CA** (see 4.2) |
| 15 | ICAI: "Minimum 7 working days…", "Case Lifecycle Module…", "Save Draft…" | taxscan ICAI fixes | CONFIRMED | **Dated 29 Aug 2025.** Team 10 says "undated" |
| 16 | "nobody talks about—until a notice arrives", "Why did I get a mismatch notice…", "less about forms…" | Business Today, 24 Dec 2025 | CONFIRMED | CA Nitin Kaushik, FCA. **The page does not say he is in practice** (see 4.2) |
| 17 | Dhumal: "technical complexities, structural limitations…"; reader: "Many filers leave Table 8C blank…" | taxguru GSTR-9 after 8 years | CONFIRMED | CA in practice, Mumbai, 24 Oct 2025. Comment 11 Aug 2026 |
| 18 | Table 8A thread: "excludes amount pertaining to last quater", "same issue Sir", "solved today i.e., 8 November 2026" | forum 616174 | CONFIRMED | OP Ramachandran S's profile says Chartered Accountant |
| 19 | BCAS: "significantly increased the compliance time sharply", "already struggling…" | Goodreturns, 15 Dec 2025 | CONFIRMED | |
| 20 | "altered reporting tables…", "insufficient time…", "scale and timing of changes…" | caclubindia news 25985 | CONFIRMED | This is the article's narration, not direct quotes from the bodies. Only BCAS is quoted directly |
| 21 | "Document collection alone can take 30–40% of total effort" | forum 615026 | CONFIRMED | Aashok FC Advisory (consultant), 26 Mar 2026 |
| 22 | TG Team: "the biggest challenge is often the volume of work…", "sales reconciliation should be completed before filing GSTR-1", 2,400 returns, internal deadlines of the 7th, 10th and 18th | taxguru ?p=1108298 | CONFIRMED | TaxGuru editorial team, 2 Dec 2026 |
| 23 | "First in my bloodline…", "Saar, my client…", "undercutting is rampant" | caclubindia viral article | CONFIRMED | Team 10 marked "undercutting is rampant" unverified. It is on the page. The X post is by CA Nitin Kaushik |
| 24 | Peanut trap: "a fee that bears little relationship…", "72,696" | taxguru Meerut article | CONFIRMED | CA Amresh Vashisht, in practice, 25 Aug 2026 |
| 25 | "sudden influx of posts…", "makes no sense for dozens of independent developers…" | forum 615111 | CONFIRMED | Aashok FC Advisory, 13 Apr 2026 |
| 26 | NIRC: "voluminous documentation…", "not due to negligence…", ₹5,000 fee | Jurishour | CONFIRMED | Letter 23 Jun 2026, article 30 Jun 2026 |

### Team 20 (social)
| # | Item | URL | Status | Note |
|---|---|---|---|---|
| 27 | Abhas Halakhandi: "Man Hours getting wasted…" | x.com/AbhasHalakhandi/… | BLOCKED | HTTP 402. Exact-phrase search found no copy |
| 28 | Aman Mittal: "3 Due dates on a single day…" | x.com/CAamanmittal/… | BLOCKED | Exact-phrase search found no copy |
| 29 | Ruwatia: "Every year the same story…" | x.com/ruwatiaofficial/… | BLOCKED | Exact-phrase search found no copy |
| 30 | Haldia: "Treasure Hunt" of Notices | x.com/haldiaarpit/… | BLOCKED | Search found no copy. The underlying fact holds: the "Additional Notices" tab was merged into "Notices and Orders" in 2026, and courts have quashed orders served only by portal upload |
| 31 | "through the weekend hoping to not let their clients suffer…" | taxscan, 13 Jan 2025 | CONFIRMED | Manu Sharma (journalist) |
| 32 | Pen-down strike: "long nights", "professional dignity" | taxscan, 24 Sep 2025 | CONFIRMED-PARAPHRASE | The page says "late nights", not "long nights". **The page gives no "9,000 posts" figure.** That number exists only in an X snippet citing LiveMint |
| 33 | Kenkre: "late fees and penalties … for no fault of their own"; Shah: "single biggest issue" | Analytics India Mag, 19 Dec 2022 | CONFIRMED | Both CAs (Goa, Mumbai). Pre-2024 |
| 34 | BCAS "moving target" | Angel One, 16 Dec 2025 | CONFIRMED | The second line was labelled as a paraphrase. The page's words are "auto-populated figures often require manual verification and adjustments" |
| 35 | ASMT-10 windows of 9–23 days, "undue compliance pressure…" | Free Press Journal, 22 Aug 2026 | CONFIRMED | CTPA and MPTLBA |
| 36 | "GST authorities are issuing non-compliance notices to small businesses." | Business Today, 16 Jul 2025 | CONFIRMED | CA Chirag Chauhan. "Thousands" comes from unnamed lawyers and accountants |
| 37 | "You cannot demand 70 hours of work for a 35-hour salary." | Business Today, 21 Nov 2025 | CONFIRMED | **Off-topic.** The article is about general corporate and fresher pay (Narayana Murthy). It does not mention CA firms |
| 38 | GSTR-3B late fee ₹50/day, cap ₹10,000 | Oneindia, 21 Apr 2026 | CONFIRMED (as printed) | The page also says nil returns are ₹20/day with a ₹500 cap. Legal nuance in 5 |
| 39 | Pune CA, 400 × ₹3,000 = ₹12 lakh, 2 interns | Business Today, 1 Aug 2026 | CONFIRMED | Posted by a friend (Paritosh Sharma), not by the CA |

### Team 30 (tools)
| # | Item | URL | Status | Note |
|---|---|---|---|---|
| 40 | "consumes 8–10 hours every month per company", "₹2 round-off…", "No memory between months" | ai.icai.org use case 217 | CONFIRMED | "Built by a practicing CA" (CA Nitheesh). Undated |
| 41 | "not less than 45 minutes but may take up to 2 or 3 hours", "skipped procedures for lower-fee clients" | ai.icai.org use case 72 | CONFIRMED | CA Abdul Kuddus Arbi. Undated |
| 42 | "unexpected JSON rejection errors…", "dangerous silent mismatch…", reader "Was struggling for long…" | taxguru GSTR-9 glitch | CONFIRMED | CA Vignesh Hariharan, in practice, Pune, 5 Dec 2025 |
| 43 | Offline tool v3.2.3/v3.2.4 hang; "after about 15 minutes of generating" | forum 614623 | CONFIRMED-PARAPHRASE | The hang reports are confirmed (22 Dec 2025 to 6 Nov 2026). The quoted phrase is not on the page: the post says "for last 15 minutes", and the same user later reports that retrying after about 20 minutes worked |
| 44 | Express GST: "ITC Reconciliation is still not up to the mark", "No Tally import for sales…", "late evening calls…", "Expensive Premium Plans", "Good value…" | SourceForge | CONFIRMED | Roles match (Partner, CA, GST practitioner, tax advocate) |
| 45 | "Vendor Reconcile data…", "Captcha…", "Bulk sync…", "CUSTOMER SUPPORT IS NOT GOOD", "remove the old data", "Syncing data (Vendor Name)" | Techjockey | CONFIRMED | The "solicited 5-star burst" claim is only partly supported: 3 of 13 reviews are 5-star "no cons", dated 2–10 Jan 2025 |
| 46 | ClearTax Expert Pack "$1,000" | cleartax.in | CONFIRMED | The price is shown in dollars only. The team's ₹85,000 is correctly tagged as an estimate |

### Team 40 (regulatory)
| # | Item | URL | Status | Note |
|---|---|---|---|---|
| 47 | BCAS 29 Dec 2025: "cross-linking of three years' compliance data", "fundamentally re-design… workbooks", "available only after mid-November", "simultaneously engaged in responding to show cause notices", "realigned to the document date", adjudication "February 2025" | bcasonline PDF | CONFIRMED | Via pdftotext. States "more than 11500 members" |
| 48 | APTPCA: "Portal readiness…", "passed ex parte…", "already blocked…", "22nd September 2025… additional reconciliation work", "accumulates day by day" | taxguru APTPCA PDF | CONFIRMED | Dated 3 Oct 2026 |
| 49 | STBA: "utilities… yet to be enabled", "defeats the very purpose…", "recur year after year…" | taxguru STBA | CONFIRMED | 12 Aug 2026, Ref STBA/2026/35 |
| 50 | "40,000–50,000 **ASMT-10** scrutiny notices" | Tribune Ludhiana, 3 Oct 2026 | CONFIRMED-PARAPHRASE | The article says "around 40,000 to 50,000 scrutiny notices". It does not say ASMT-10 |
| 51 | FOCIA: "reserved for cases involving fraud…", "uploaded only on the GST portal…", "registered posts…" | KNN, 4 Jun 2026 | CONFIRMED | |
| 52 | Khaitan: "Frivolous, sketchy notices…", "cost of contesting them disproportionate", INR 10,000 SCN threshold, "April 2027", "commonly miss the GSTR-3B due date…", "several times the tax" | Khaitan ERGO PDF | CONFIRMED | Via pdftotext |
| 53 | MCTC GSTAT: "double payments", "Error 210", "Server Error 500", "Over 4.8 lakh backlog appeals pending" | taxguru MCTC GSTAT | CONFIRMED-PARAPHRASE | The page says "over 4.8 lakh backlog appeals" and "over 4.8 lakh pending backlog appeals". The other items are verbatim. Letter 26 Jun 2026 |
| 54 | MCTC Oct 2026: "delayed generation of GSTR-2B", "heavy JSON files", "immense mental agony and panic" | taxguru ?p=1093472 | CONFIRMED | **This page gives no membership number.** The "~1,350+ members" must come from another MCTC document |
| 55 | TPAA: "barely 24 to 48 hours…" | taxguru TPAA PDF | CONFIRMED | 31 Oct 2026 |
| 56 | GSTAT: 74,758 filed vs 2–2.5 lakh expected, ~30,000 tokens, ~3.5 lakh first appeals, "I was a bit disheartened" | Deccan Chronicle, 21 Aug 2026 | CONFIRMED | GSTAT President |
| 57 | KSCAA GSTAT: "contradictory directions…", "no offline tool", "no copy-paste facility…", "nearly nine years…" | taxguru KSCAA GSTAT | CONFIRMED | 23 Jun 2026 |

### Team 50 (practice economics)
| # | Item | URL | Status | Note |
|---|---|---|---|---|
| 58 | ICAI members 4,23,105; practice 1,54,552 / 7,013 / 2,61,539 | Jurishour, 29 May 2026 | CONFIRMED | The detailed table totals 4,23,104 |
| 59 | 1,00,138 firms; 72,696 proprietorships / 73,365 people; 2,129 firms with 6+ partners; regional shares | The Finance Story, 27 Oct 2025 | CONFIRMED | "Employing" is undefined on the page, so the team's ambiguity caveat is right |
| 60 | Hiregange: "90% … barely 10–15%", "100,000 CA firms… never cross ₹10 crore"; comment "blink of dying stage" | The Finance Story, 8 Feb 2026 | CONFIRMED | The page gives the firm as "700+" in one place and "250-member" in another. The commenter is CA N R Kabra, Pune |
| 61 | ICAI fee scale: GST returns A/B/C, SCN reply ₹15k–30k, audit and reconciliation | Studycafe, 22 Sep 2023 | CONFIRMED | **"Feb 2020 scale" is not on this page** |
| 62 | Low tender quotes, "extremely low and does not match…" | Studycafe, 16 Jul 2026 | CONFIRMED | ICAI PDC, decision 2 Jul 2026 |
| 63 | ICAI AI survey: "Nearly half… rarely or never used AI", ~1,100 members, barriers | ai.icai.org | CONFIRMED | No date on the page. The team's "about May 2024" comes from an image filename |
| 64 | "2 to 4 hours per month", "100+ staff hours per month", "25–30 clients", "last often takes longer…" | forum 615053 | CONFIRMED-PARAPHRASE | The reply says "over 100 staff hours per month". **No poster in the thread says they are a practising CA** |
| 65 | EIRC: "Audit fees have stagnated…", "poaching ground for the Big 4", "office boy cum…", "Internal processes still largely manual and partner-driven" | EIRC Growth Summit PDF | CONFIRMED (text), **MISCHARACTERISED** | See 4.1. These are a **hypothetical case study** ("Consider a mid-sized CA firm, M/s A & Co.") and discussion prompts by one CA, not testimony from a firm |
| 66 | ACCA: 1,077 respondents, 83% students; 81% / 62%; 47%; 56%; 53% | ACCA India 2026 PDF | CONFIRMED | The team's caveat that these are mostly students is correct |

### Team 60 (rule changes)
| # | Item | URL | Status | Note |
|---|---|---|---|---|
| 67 | LKS: "removes the practical ability…", "cash flow issues and delayed refunds", "involuntary tax liability…", "surge of litigation…" | lkslaw.com | CONFIRMED | 19 Jun 2025 |
| 68 | LKS: "limited recourse" | same | NOT FOUND | The page says "no immediate recourse for correction". The team labelled it a summary but still put it in quote marks |
| 69 | ISF: "additional expense of Rs. 1.5 Lakhs per annum…" | PR Newswire, 1 Apr 2025 | CONFIRMED | No method given. "Expensive third-party GSPs" is not in this release (the team attributes it to a reprint) |
| 70 | "not been well accepted…", "operational bottleneck", Najib Shah quote | TAXO (CNBC-TV18), 27 May 2025 | CONFIRMED | Unnamed sources, plus a former CBIC chairman |
| 71 | Tarun Goyal: "choking the working capital pipeline", ₹36 vs ₹14/kg, ~10% working capital, 9–12% interest | Business Today, 27 Oct 2025 | CONFIRMED | **The ₹12 lakh/month figure is internally inconsistent in the source:** ₹1,200/tonne × 100 t = ₹1.2 lakh |
| 72 | Refunds "previously took up to about 90 days" | same | CONFIRMED-PARAPHRASE | The page says "refunds sometimes took nearly 90 days" |
| 73 | GSTN: "only validating the values in Table -12…", "preventing businesses with no B2B sales…" | Angel One, 10 Jun 2025 | CONFIRMED | |
| 74 | "GSTN regrets technical difficulties…", "strong representations from Chartered Accountants…" | taxscan, 21 Apr 2026 | CONFIRMED | |
| 75 | CBIC note: "not properly using these facilities… demand notices", "instead of directly amending…", "return period of April, 2027" | taxguru CBIC note PDF | CONFIRMED | Via pdftotext |
| 76 | "may add another layer of compliance…", "Unintentional dismissal of credit notes…" | blog.saginfotech.com | CONFIRMED | **SAG Infotech sells Gen GST.** The team tagged this "journalist summary" and counted it as a distinct source. It is a vendor blog quoting unnamed "experts" |
| 77 | BCAS "9,000+ members" | BCAS PDF, 30 Nov 2026 | NOT FOUND | Both BCAS letters say "more than 11,500 members". Teams 10, 40 and 50 have this right |

---

## 4. Distinct-source and speaker checks

### 4.1 Hypothetical material counted as testimony (team 50)
- The EIRC Growth Summit PDF (12–13 Jun 2026) is CA Ameet Patel's **discussion guide**: fictional firms ("M/s A & Co.", "M/s R K Jajodia & Associates") and questions for participants.
- Team 50 cites it as "Practising CA (roundtable case study)" evidence in three pains:
  - P1, fees: "Audit fees have stagnated"
  - P8, people: "poaching ground", "office boy cum…"
  - P10, tech adoption: "largely manual and partner-driven"
- At most it shows what one senior CA thinks is worth discussing. **Remove it from the distinct-source counts:** P1 goes from 6 to 5, P8 from 4 to 3, and P10 from 3 to 2.

### 4.2 Speaker labels that overstate "practising CA"
- **CA Nitin Kaushik (Business Today).** Team 10 (P2, P3) and team 50 (P2, P3) label him "practising CA". The page says "chartered accountant, FCA, LLB", not in practice. Team 40 got this right.
  - He is also the voice behind the ₹18 crore viral post (team 10 P7) and the ₹5.2 lakh unpaid-fee post (team 20 P7).
  - **One influencer is carrying four pains across three teams.**
- **S Prasad (Taxguru, Mysuru).** The profile qualification is "Graduate". He is a tax practitioner, not a CA. The teams label him "senior tax practitioner", which is right, but team 10's surprise #2 groups him with the "practising CAs" whose complaints target the law. Treat that quote as non-CA.
- **Meenal Goel (team 20 P9).** The article is about general Indian corporate pay, not CA firm staff. Drop it from P9, which goes from 3 to 2 sources, one of them a snippet-summary.
- **SAG Infotech blog (team 60 P1).** This is a vendor, not a journalist. P1 goes from 7 to 6, and two of those six (CNBC via TAXO, ISF) quote no CA.
- **"Abhishek Raja 'Ram'"** (team 20, X case-law poster) and **CA Abhishek Raja**, who signed the NIRC GSTAT representation (team 10 P9), may be the same person. I could not confirm this. If they are, the two appearances are one voice.

### 4.3 One forum consultant behind most "hours" figures
Aashok Kumar Sharma, posting as "Aashok FC Advisory" (finance/compliance consultant, not a CA), is the source of:
- "30–40% of total effort" (teams 10, 30, 50)
- "2 to 4 hours per month" and "over 100 staff hours" (team 50)
- the scam warning and the caution thread (teams 10, 50)
- the IMS rejection advice and the "Table 4 is still editable" reply (team 60)
- replies in 616174 and 614623

**"Tax Garden"** (tax consultant whose replies end in a sales pitch) is the source of "3–5 hours for a medium business" (teams 10, 50) and the contradicting Table 4 reply.

**Net effect:**
- Every forum hour figure comes from two non-CA consultants, one of them promotional.
- The only hour figures from CAs are the two ICAI use-case pages (217: 8–10 h a month per company; 72: 45 min to 3 h per client). Both are written by CAs who built a tool.
- No hour figure comes from a neutral practising CA.

### 4.4 Syndication and the same source counted more than once
- **KSCAA IMS representation (28 Jun 2025):** cited by all six teams. Within each team it counts once, which is fine. In a cross-team synthesis it is **one** source, not six.
- **BCAS's GSTR-9 extension ask (Dec 2025)** appears as:
  - the BCAS PDF (teams 40, 50)
  - Goodreturns and CAclubindia 25985 (team 10, counted as 2)
  - Angel One (team 20)
  - a TaxGuru X post "reporting a professional body" (team 20)
  
  **It is one ask, reported through four outlets.** Team 10 P3 (7 sources) is really 6 distinct bodies or authors. Team 20 P3 (9) is about 7, two of them pre-2024 or a GSTN advisory.
- **Business Today GSTR-9 article (Nitin Kaushik):** used by teams 10, 20, 40 and 50. One source.
- **Team 20 P2 (9 sources):**
  - CA Himank Singla is 3 of the 9.
  - The Chirag Chauhan post and the Taxscan pen-down item cover the same event.
  - One post is from 2021.
  - **That leaves about 5 distinct speakers in 2024–26**, and most are about the income-tax audit deadline, not GST.
- **Team 20 P1 (10 sources):**
  - one item is not a complaint (Sinhal: "March'2026 GSTR-3B is crucial…")
  - two are pre-2025 (2022 AIM, 2024 X)
  - three are journalist reports
  - six are X snippets I could not verify
- **Taxguru reader Srinivasa Reddy Maram** is quoted in team 10 P2 and P3 as two separate "reader" sources. Same person.

### 4.5 Speaker checks that held up
- Signed CA authors are confirmed in practice: Varun Gupta (Delhi), Santosh Dhumal (Mumbai), Vignesh Hariharan (Pune), Amresh Vashisht (Meerut), Manoj Gupta. The Table 8A forum OP (Ramachandran S) is a CA.
- The association letters are real, dated and signed: BCAS ×2, KSCAA ×2, APTPCA, STBA, MCTC ×2, TPAA, NIRC.
- These are the strongest evidence in the whole set.

---

## 5. Numbers: wrong, unsourced or incomplete

| Number | File | Problem |
|---|---|---|
| BCAS "9,000+ members" | 60 P1 | Wrong. Source says "more than 11,500 members" |
| GSTR-9 late fee "₹200/day capped at 0.5% of turnover" | 40 P1/P10, 50 P2 | The source prints this, but it is only the top slab. My understanding of Notification 07/2023-CT (verifier's knowledge, not re-fetched): ₹50/day capped at 0.04% for turnover up to ₹5 cr, ₹100/day capped at 0.04% for ₹5–20 cr, and ₹200/day capped at 0.5% above ₹20 cr. Most CA-firm clients fall in the lower slabs. **Check against the notification before quoting** |
| GSTR-3B late fee "₹50/day, capped at ₹10,000" | 20 P1, WTP | Same issue. Oneindia prints this, but caps are turnover-based (₹2,000 / ₹5,000 / ₹10,000 under Notification 19/2021-CT, from my knowledge). Nil returns: ₹20/day, cap ₹500 |
| "nearly 9,000 posts" for #PenDownNoExtensionNoAudit | 20 P2 | Only in an X snippet citing LiveMint. The Taxscan article gives no count. Unverified |
| "40,000–50,000 ASMT-10 notices" | 40 P2 | The source says "scrutiny notices", not ASMT-10. It is a trade forum's own estimate |
| ₹12 lakh/month refund at 100 tonnes | 60 P8 | Internally inconsistent in the source (₹1,200/t × 100 t = ₹1.2 lakh). Do not reuse |
| "Feb 2020" ICAI fee scale | 50 P1 | Not stated at the cited URL. The fee figures are confirmed |
| MCTC "~1,350+ members" | 40 P7 | Not on the cited page (?p=1093472). Possibly in the 2025 MCTC PDF, which I did not check |
| Taxscan ICAI suggestions "undated" | 10 P2 | Dated 29 Aug 2025 |
| "5,040 hours / ~2.8 FTE" for 30 clients | 40, 60 | Correctly tagged as a vendor-founder estimate. Arithmetic checks out. **Not evidence** |
| "3–4 hours drafting each reply" (notices) | 20 WTP | Vendor claim, correctly tagged. **This is the only per-notice time figure in the whole set** |
| ₹275 interest on ₹18,000 | 10, 40, 60 | Confirmed in the source. Team 10/60 arithmetic (31/365 → ₹275) and team 40's (÷12 → ₹270) are both fine |
| 1.01 people per proprietorship | 50 | Arithmetic is right (73,365 / 72,696). The caveat about the meaning of "employing" is warranted |
| Staff cost ₹7,500–15,000/month | 50 P5 | Labelled as an estimate with reasoning, but it rests on one consultant's 2–4 h claim (4.3) |

---

## 6. Pains that rest only, or mainly, on weak or vendor evidence

| Pain | File | Why weak |
|---|---|---|
| Document collection takes "30–40% of effort" | 10 P6, 30 P6, 50 P6 | The number comes from one consultant. The pain itself has one CA voice (Meerut: "Substantial time spent collecting, correcting and reconciling client data") and the TG editorial |
| Monthly ITC matching **hours** | 10 P1, 30 P1, 50 P5 | The pain is well evidenced by CA bodies (KSCAA, BCAS, MPTLBA). The **hours** are not (see 4.3) |
| Notice-reply **time** | 20 WTP, 10 P2 | Only a vendor claim. The notice pain itself is strongly evidenced (associations, Khaitan, signed CAs) |
| Reconciliation output is noise | 30 P11 | Single CA tool-builder |
| Running the office in WhatsApp and spreadsheets | 30 P7 | Two CA-authored tool pitches |
| Rate-change (22 Sep 2025) workload | 10 P10, 60 P8, 40 P12 | No practising CA voice. One association line (APTPCA), one business owner, academics, and vendor explainers |
| Staff and articles | 10 P11, 20 P9, 50 P8 | Off-topic (Goel), hypothetical (EIRC) and student surveys (ACCA). One real CA line (Meerut) |
| Low tech adoption | 50 P10 | EIRC is hypothetical. The WIRC 2019 figure is a second-hand snippet. Only the ICAI AI survey is solid |
| Table 12 HSN as a standing pain | 20 P6 | A GSTN tweet plus unverified snippet-summaries. Team 60 P7 covers it better as a one-time shock |

**Pains that survive verification well:**
- GSTR-9/9C annual squeeze: many signed bodies, CA authors, a confirmed Table 8A glitch thread, and the BCAS and APTPCA PDFs.
- Notice volume, short windows and ex-parte risk: FPJ, Khaitan, KNN, APTPCA, ICAI and a signed Delhi CA.
- IMS and 3B locking, plus the April 2027 hard gate: KSCAA, BCAS, the CBIC note, Khaitan and LKS.
- Portal and offline-tool failures at deadlines: taxscan, MCTC, TPAA, a Pune CA article, and forum threads spanning 11 months.
- Fee pressure: Meerut CA, the ICAI disciplinary notice, Hiregange, and the viral post.
- GSTAT 2026: KSCAA, MCTC, NIRC, Deccan Chronicle.

---

## 7. Team reliability grades

| Team | Grade | Reason |
|---|---|---|
| 10 Forums | **A** | All 26 checked items are at the URL. Snippet and promotional replies are honestly flagged. Two slips: a "practising CA" label (Kaushik) and one wrong "undated" |
| 20 Social | **C** | The fetched items are accurate, but most quotes are X snippets that cannot be verified. Headline counts are inflated by a repeated speaker, off-topic items and pre-2024 posts. One mis-scoped quote (Goel) |
| 30 Tools | **A** | Every checked quote and price is confirmed. Tool-builder and promoter bias is clearly flagged. One paraphrase is shown in quote marks (614623). The review-burst claim is only partly supported |
| 40 Regulatory | **A** | All primary PDFs are confirmed line by line. Speaker labelling is the most careful of all six files. Minor: "ASMT-10" is overstated, the "4.8 lakh" wording is off, a membership figure is not at the cited URL, and the late fee shown is the top slab only |
| 50 Practice | **B** | Statistics and fee scales are confirmed. But a hypothetical EIRC case study is used as testimony in 3 pains, consultant hour claims carry the staff-cost estimate, Kaushik is mislabelled "practising", and "Feb 2020" is not at the cited URL |
| 60 Changes | **B** | Primary sources are confirmed (CBIC note, LKS, BCAS, Khaitan). But the BCAS membership figure is wrong, a vendor blog is mis-tagged as a journalist and counted, two paraphrases are in quote marks, and an inconsistent ₹12 lakh figure was passed on unchecked |

---

## 8. What a synthesis should do with this

1. **Count distinct sources across teams after de-duplicating** KSCAA-IMS, the BCAS Dec 2025 ask, the Business Today/Kaushik article and the Aashok consultant replies.
2. **Do not quote any hour figure as "CAs say".** Label every hour figure as "a consultant's claim" or "a CA tool-builder's claim". Getting real hours (per notice, per GSTR-9, per client per month for 2B) is still the most important gap.
3. **Do not quote X posts externally until a person has opened them.**
4. **Fix before reuse:**
   - BCAS membership: 11,500+
   - late fees: give the turnover slabs
   - drop the ₹12 lakh refund figure
   - drop the EIRC "testimony"
   - drop the Meenal Goel quote
   - re-tag SAG Infotech as [vendor claim]
5. **Weight associations' signed letters and signed CA articles highest.** They held up 100% under checking.
