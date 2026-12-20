# 50 · Practice economics: how Indian CA practices are built and where capacity goes

Team: Practice economics. Research date: 2026-12-16.
Question: What do practising CA firms in India (especially GST-heavy practices) most want solved, what does each problem cost them, when does it hit, and what do they already pay for?
Scope: this note studies CA firms only. It does not look at or mention any product.

---

## 1. Method

**Channel:** ICAI statistics, practitioner-body representations (BCAS, KSCAA, MPTLBA, Malad Chamber), ICAI fee scales, practitioner articles on TaxGuru, CAclubindia and The Finance Story, CAclubindia forum threads, news coverage (Business Today, Taxscan, Tribune), and the ACCA India talent survey.

**Queries:** 36 attempted. 32 ran and 4 were blocked when the shared web-search budget ran out.
- English: ICAI membership and firm counts; ICAI minimum fee scale; GST, GSTR-9 and notice-reply market fees; articleship stipend; staff attrition; burnout; portal glitches; late client data; per-client reconciliation hours; GST software and Tally prices; revenue per employee; GST notice counts; IMS, GSTR-3B hard-lock and DRC-01C reactions; BCAS GSTR-9 extension; GSTAT appeals.
- Hindi/Hinglish: "GST notice reply kaise CA fees kitni hoti hai"; "GSTR 9 mismatch notice CA ki pareshani client data nahi deta".
- Blocked by the budget: ICAI peer review burden; CA reactions to the 22 Sep 2025 GST rate rationalisation; LinkedIn posts by practising CAs; a follow-up on the Pune ITR-fee post.

**Sources read in full:** 29 distinct pages or PDFs. Two PDFs (the BCAS representation and the ICAI growth-summit roundtable notes) came back from the fetch tool as binary, so I extracted their text locally with `pdftotext`.

**What failed:**
- WIRC-ICAI practice-management PDF: DNS failure, so its survey numbers are unverified.
- ICAI Quick Insights fee page: 404.
- Tally "hidden cost" blog: 403.
- KDK cost-of-running-a-firm blog: redirect, no content.
- Taxscan's ICAI-fee article: paywalled after the intro.
- Reddit r/CAIndia returned no threads in two attempts.
- ICAI AI-survey page: its percentages are inside chart images and could not be read.

**Evidence tags:**
- [source]: a figure as printed at the URL.
- [snippet]: seen in a search result only, page not opened.
- [computed]: my own arithmetic, shown.
- [estimate]: my own reasoning, stated.
- [vendor claim]: from a seller's marketing. Not used as evidence of pain.

**Speaker labels:** practising CA / CA body (practitioner association) / CA firm staff or article / tax consultant / journalist / regulator (ICAI) / software vendor / student researcher.

---

## 2. The shape of the profession (context for every pain below)

| Fact | Figure | Tag |
|---|---|---|
| ICAI members, 1 Apr 2025 | 4,23,105 | [source] https://www.jurishour.in/columns/india-has-around-4-23-lakh-active-ca/ (29 May 2026, journalist, from ICAI 76th Annual Report) |
| Full-time practice / part-time / not in practice | 1,54,552 / 7,013 / 2,61,539 | same [source] |
| Share in practice | (154,552 + 7,013) / 423,105 = **38.2%** | [computed] |
| Registered CA firms, Oct 2025 | **1,00,138** firms "employing" 1,83,642 professionals | [source] https://thefinancestory.com/mid-sized-indian-ca-firms-employing-20-percent-audit-workforce (27 Oct 2025, journalist, ICAI data via ETCFO) |
| Proprietorship firms | 72,696 firms, 73,365 people | same [source] |
| Proprietorship share of firms | 72,696 / 100,138 = **72.6%** | [computed] |
| People per proprietorship | 73,365 / 72,696 = **1.01**. If "employing" means CA members attached to the firm, almost every proprietorship is a single CA. If it means all staff, the figure is implausibly low. The meaning is ambiguous. | [computed] |
| Firms with 6+ partners | 2,129 firms (2.1%), 41,478 people, which is 22.6% of the people counted | [source] + [computed] |
| Firms with more than 10 partners | "fewer than 1% of firms had more than 10 partners" (2022 ICAI data) | [source] https://www.businesstoday.in/india/story/big-four-gap-why-india-lacks-a-home-grown-big-four-despite-a-huge-chartered-accountant-pool-559227-2026-10-02 (2 Oct 2026, journalist) |
| Regional share of COPs | West 32%, Central 21%, South 20%, North 19%, East 8% | [source] thefinancestory, as above |

**Reading:** the typical firm is one CA. Any pain that eats the proprietor's own evenings lands on a single person with no one to delegate to. Section 3 shows this repeatedly.

---

## 3. The pain list (ranked by distinct sources × severity)

### P1. Fees don't pay for the judgement: undercutting, and clients who see compliance as a commodity
- **Who:** proprietorships and small firms, in all cities. ICAI now treats it as a profession-wide issue.
- **When:** continuous. It peaks in visible episodes during ITR season (July–Aug) and audit tenders.
- **Cost:** money, plus quality risk. The low fee leaves no room to invest in staff or tools.
- **Distinct sources:** 6. Five are practitioners or a regulator; one is a news roundup of CA posts on X.

| Date | Speaker | Quote / figure | URL |
|---|---|---|---|
| 25 Aug 2026 | Practising CA (Meerut) | "Competition based principally on fee reduction, making investment in quality increasingly difficult." Also: "absorbs unlimited risk for a token fee" | https://taxguru.in/?p=1073090 |
| 7 Aug 2026 | Journalist quoting a practising CA and CA users on X | Client to CA: "My previous CA charged only ₹1,000. I am already overpaying you." CA on X: "This kind of fee cut forces other CAs to drive down their prices too. Please value yourself" | https://thefinancestory.com/?p=27790 |
| 8 Feb 2026 | Practising CA, ICAI Council member, founder of a 700+ person firm | "When I started, compliance work made up almost 90% of what we did. Today, it's barely 10–15%." Also: "India has 100,000 CA firms…But most will never cross ₹10 crore in revenue." | https://thefinancestory.com/ca-firms-struggling-stuck-in-a-peanut-earnings-trap-is-ca-degree-wasted-on-compliances |
| 8 Feb 2026 (comment, undated) | Practising CA, Pune (reader comment) | "Many Proprietorship firms are on the blink of dying stage" | same URL |
| 16 Jul 2026 (ICAI decision 2 Jul 2026) | Regulator (ICAI Professional Development Committee) | Quotes that are "extremely low and does not match the size, value, volume, manpower requirement, or nature of the work involved" may be referred to the Director (Discipline) | https://studycafe.in/icai-announces-action-against-ca-firms-quoting-extremely-low-tender-fees-425767.html |
| 12–13 Jun 2026 | Practising CA (roundtable case study, Growth Summit, EIRC-ICAI) | Mid-sized Mumbai firm: "Audit fees have stagnated due to intense competition." "Compliance work is increasingly automated." | https://www.eirc-icai.org/resource/background-material-download/326 |
| undated [snippet] | Journalist, on a CA's viral X post | Client worth about ₹18 crore bargained over a ₹10,000 ITR fee | https://www.caclubindia.com/articles/client-worth-rs-18-crore-bargains-over-rs-10000-itr-filing-fee-cas-reaction-goes-viral-55914.asp |

**Fee anchors: recommended versus market**

| Item | ICAI recommended minimum (Feb 2020 scale) | Market listing | Gap |
|---|---|---|---|
| GST challan/returns | Class A ₹15,000+ plus ₹4,000/month; Class B ₹10,000+ plus ₹3,000/month; Class C ₹8,000+ plus ₹2,000/month [source] https://studycafe.in/know-minimum-fee-recommended-by-icai-to-chartered-accountants-related-to-gst-registration-and-other-services-255380.html (22 Sep 2023) | ₹1,500–₹5,000 a month in vendor blogs [snippet][vendor claim] | Class C minimum if the base is a one-off: 8,000 + 12 × 2,000 = ₹32,000 for year one [computed]. The page does not say whether the base is one-off or annual. |
| Adjudication/show-cause notice reply | Class A ₹30,000+, B ₹20,000+, C ₹15,000+ [source] studycafe, above | ASMT-10 reply ₹3,999–₹9,999 (Gurugram listing); ₹3,500 per reply (Hyderabad listing); ₹1,999 flat (online service) [snippet][vendor claim] | The ICAI minimum is 3.8–7.5× the low-end listings: 15,000 / 3,999 = 3.8; 30,000 / 3,999 = 7.5 [computed] |
| Audit of accounts and reconciliation statement | A ₹40,000+, B ₹20,000+, C ₹12,000+ [source] studycafe | No neutral market data found | n/a |
| ITR (for context) | n/a | Pune CA: about 400 clients × ₹3,000 = ₹12 lakh in a season [source] https://businesstoday.in/latest/trends/story/rs12-lakh-in-just-days-viral-post-on-pune-cas-itr-earnings-sparks-debate-amid-itr-filing-546672-2026-08-01 (1 Aug 2026, second-hand X post, unverified). ₹1,500 for a ₹1 crore+ income client [source] thefinancestory | 400 × 3,000 = 12,00,000 [computed] |

No 2024–2026 revision of the ICAI scale was found. Sources still cite the February 2020 scale [snippet].

### P2. The November–December collision: tax audit, then GSTR-9/9C, plus adjudication deadlines in the same window
- **Who:** GST-heavy firms of every size, and firms that also do tax audits.
- **When:** seasonal, roughly 10 Nov to 31 Dec. Smaller crunches come around the 11th and 20th of each month and at holiday extensions (for example January 2025).
- **Cost:** time, through a compressed window. Client risk: a GSTR-9 late fee of ₹200/day, capped at 0.5% of turnover [source], and notices.
- **Distinct sources:** 6, including 2 formal CA-body representations.

| Date | Speaker | Quote / figure | URL |
|---|---|---|---|
| 29 Dec 2025 | CA body (BCAS, 11,500+ members) | "due to the extension of tax audit due dates from 30th September to 10th November, the audited financial data required for GSTR-9/9C became available only after mid-November." Also: "during November and December 2025, taxpayers and their advisors have been simultaneously engaged in responding to show cause notices, preparing submissions and attending personal hearings, alongside year-end and annual return compliances." | https://bcasonline.org/wp-content/uploads/2025/12/BCAS-GSTR-99C-Follow-up-Representation-2912.pdf |
| same | CA body (BCAS) | The section 73 adjudication deadline for FY 2021-22 and the section 74 deadline for FY 2018-19 "also falls on 31-12-2025", whereas the year before "the adjudication due date then was in February 2025" | same |
| 27 Dec 2025 | Journalist summarising BCAS, Malad Chamber of Tax Consultants, MPTLBA and CTPA Indore | Malad Chamber: "the scale and timing of changes make timely compliance extremely difficult." Practitioners: "late-stage clarifications have left insufficient time to fully understand" | https://www.caclubindia.com/news/gstr-9-gstr-9c-deadline-extension-sought-as-compliance-complexities-rise-25985.asp |
| 24 Dec 2025 | Practising CA (FCA), quoted by journalist | "Every year around December, my DMs start filling up." "The GST Annual Return is something nobody talks about—until a notice arrives." | https://www.businesstoday.in/personal-finance/tax/story/nobody-talks-about-gstr-9-till-a-notice-hits-ca-flags-risks-for-overlooking-gstr-9-filing-508110-2025-12-24 |
| 13 Jan 2025 | Journalist (Taxscan) | An extension "piles on additional work for CAs" and "is a double-edged sword". The 10 Jan 2025 portal downtime forced weekend work. | https://www.taxscan.in/pain-of-gst-due-date-extension-around-holidays-the-untold-story-of-cas-and-tax-practitioners/478530 |
| 25 Aug 2026 | Practising CA | "Continuous deadline pressure created by law, portals and client delay, with the professional absorbing the operational cost" | https://taxguru.in/?p=1073090 |

**Monthly load arithmetic:** a firm with 100 monthly filers files 100 × 2 × 12 = 2,400 GSTR-1 and GSTR-3B returns a year, excluding annual returns, refunds and notices [source] https://taxguru.in/?p=1108298 (2 Dec 2026, TaxGuru editorial team). The suggested internal deadlines are books by the 7th, GSTR-1 review by the 10th and IMS actions by the 18th, against official dates of the 11th and the 20th [source] same.

### P3. GSTR-9 has become a three-year, audit-scale reconciliation (Table 6A1, 7, 8A logic change, Table 12/13 spill-overs)
- **Who:** every GST practice. The load is heaviest for clients with many suppliers and with credit notes or reversals.
- **When:** seasonal, in Oct–Dec for the previous year. The pain returns when notices arrive up to 42 months later.
- **Cost:** time; firms had to re-build their reconciliation workbooks; client risk, because GSTR-9 cannot be revised once filed [source: Business Today, above].
- **Distinct sources:** 4.

| Date | Speaker | Quote | URL |
|---|---|---|---|
| 29 Dec 2025 | CA body (BCAS) | GSTR-9 now "effectively mandates the compilation and cross-linking of three years' compliance data". GSTN's FAQs "require taxpayers and professionals to fundamentally re-design long-standing reconciliation workbooks and internal processes". From FY 2024-25, Table 8A is "realigned to the document date, irrespective of the GSTR-2B period". | BCAS PDF, above |
| 20 May 2026 | Senior tax practitioner (Mysuru) | "This is a full-scale accounts audit — not a return filing." The data spans "six separate data sources that frequently contradict each other". Professionals "are spending enormous time and resources on GSTR-9 filings". | https://taxguru.in/goods-and-service-tax/gstr-9-annual-return-unresolved-crisis-gst-reconciliation-itc-matching.html |
| 24 Dec 2025 | Practising CA | "The system is no longer asking, 'Did you file?' It's asking, 'Does your story make sense?'" | Business Today, above |
| 27 Dec 2025 | Journalist summarising CA bodies | Form revisions in June 2024, December 2024 and mid-2025; FAQs in October 2025; advisories in early December 2025 | caclubindia news, above |

GSTR-9C is self-certified and no longer needs a CA's signature [snippet]. A CA's GSTR-9C fee is therefore for preparation and review, not for a statutory certificate. That makes the value of the work harder to show the client.

### P4. Notice volume and data-matched scrutiny: ASMT-10 waves, automated DRC-01B/01C with 7-day windows, and SCN replies needing invoice-level evidence
- **Who:** GST practices, whose clients receive the notices.
- **When:** episodic waves (for example August 2026) plus every month for DRC-01B/01C. Year-end adjudication deadlines also apply (see P2).
- **Cost:** unplanned time, often at low fees (see the P1 fee gap). Client risk includes ex-parte orders and a blocked GSTR-1 if a DRC-01C goes unanswered [snippet].
- **Distinct sources:** 5.

| Date | Speaker | Quote / figure | URL |
|---|---|---|---|
| 1 Sep 2026 | Practising CA (Delhi) | "During August 2026, the GST Department issued a significant number of notices covering different financial years." Administration is "becoming progressively data-driven". "Merely because an invoice appears in GSTR-2B does not automatically mean that the related ITC is legally admissible." | https://taxguru.in/goods-and-service-tax/gst-notices-rise-key-issues-itc-turnover-rcm-bills.html |
| 4 Sep 2026 | Reader comment on that article | "the surge in ASMT-10 notices" | same |
| 30 Jan 2024 | CA firm staff (article assistant at a large CA firm) | "The last one and half years has seen a sudden rise in litigation." "This has burdened the taxpayers, professionals and the departments significantly." Replies are due "within 7 days". | https://www.caclubindia.com/articles/automated-notices-under-gst-drc-01b-and-drc-01c-51035.asp |
| 14 Jan 2025 | CAs (unnamed), via journalist | About 10% of department notices relate to ITC discrepancies (paraphrased in the article) | https://www.caclubindia.com/news/tax-professionals-urge-govt-to-enhance-gst-ims-for-better-compliance-24378.asp |
| 29 Dec 2025 | CA body (BCAS) | SCN responses and personal hearings ran alongside annual returns in Nov–Dec 2025 | BCAS PDF |

No official national count of GST notices for FY 2024-25 was found. The Rajya Sabha answers in results cover only online-gaming SCNs [snippet].

### P5. Monthly ITC reconciliation and IMS: supplier-dependent, no bulk action, unclear legal effect
- **Who:** monthly filers with many purchase invoices, and the article or staff doing the matching.
- **When:** monthly, between the 14th and 20th.
- **Cost:** time: 2–4 hours per client per month by Excel (one consultant's forum claim); 3–5 hours "for a medium business" (one tax consultant). Money: credit is lost if suppliers don't file.
- **Distinct sources:** 5. Two are CA-body representations; the two forum replies came from promotional posters.

| Date | Speaker | Quote / figure | URL |
|---|---|---|---|
| 28 Jun 2025 (pub. 29 Jul 2025) | CA body (KSCAA) | IMS action "can be taken only by searching for individual invoices, which is highly impractical" for 500+ invoices. "there is no statutory provision or official guidance that clearly defines the legal implications of these actions." KSCAA asks that IMS be "made optional or relaxed for SMEs". | https://taxguru.in/goods-and-service-tax/representation-issues-faced-gst-payers-respect-ims.html |
| 14 Jan 2025 | Practitioner body (MPTLBA president) | IMS "restricts taxpayers to just three options: accept, reject, or pending" and "creates a dependency on suppliers for invoice corrections" | caclubindia news, above |
| 31 Mar 2026 | Finance compliance consultant (forum) | "2 to 4 hours per month" per mid-sized client via Excel. Firms with 100+ clients lose "100+ staff hours per month". | https://www.caclubindia.com/forum/how-long-does-gstr-2a-reconciliation-take-your-firm-per-client-quick-survey-615053.asp |
| 31 Mar 2026 | Forum poster (firm of "around 25–30 clients", also building a tool) | Still uses Excel/VLOOKUP | same |
| 14 Jul 2026 | Tax consultant (forum; reply ends in a promotion) | "Manual matching takes 3-5 hours for a medium business." "Follow up with supplier before the 20th or lose the ITC for the month." | https://www.caclubindia.com/forum/research-how-do-ca-firms-handle-gstr-2b-reconciliation-amp-ims-not-selling-anything--615624.asp |
| 13 Nov 2026 | Automation consultant (forum, promotional) | Exception resolution: "the last often takes longer than the reconciliation itself" | 2A thread, above |

- **Firm-level load:** a 30-client firm at 2–4 hours per client is **60–120 staff hours a month** [computed from a single forum claim].
- **Staff-cost value:** at about ₹125 an hour this is roughly **₹7,500–₹15,000 a month** [estimate]. The hourly rate assumes about ₹25,000 a month of staff pay over about 200 working hours. The pay band is from Indeed: ₹11,642–₹36,572 a month across CA-firm roles [snippet] https://in.indeed.com/cmp/Ca-Firm/salaries.

### P6. Chasing client data: WhatsApp and email, inconsistent formats, late or incomplete submissions
- **Who:** all GST practices. It is worse for undisciplined small-business clients.
- **When:** monthly, between the 1st and 10th. Peaks before the annual return.
- **Cost:** time. One unverified claim puts it at 30–40% of total effort. Late-filing risk falls on the client.
- **Distinct sources:** 4. Only one is a named practising CA; the forum figures come from consultants.

| Date | Speaker | Quote | URL |
|---|---|---|---|
| 25 Aug 2026 | Practising CA (Meerut) | "Substantial time spent collecting, correcting and reconciling client data rather than exercising judgment" | https://taxguru.in/?p=1073090 |
| 26 Mar 2026 | Finance compliance consultant (forum) | "Document collection alone can take 30–40% of total effort." "Most CA firms start with WhatsApp + Email, but it's inefficient." | https://www.caclubindia.com/forum/how-do-you-collect-documents-invoices-from-clients-every-month--615026.asp |
| 2 Dec 2026 | TaxGuru editorial team | "Many filing delays occur because clients share accounting data in different formats every month." "the biggest challenge is often the volume of work rather than understanding GST rules" | https://taxguru.in/?p=1108298 |
| 13 Nov 2026 | Automation consultant (forum, promotional) | "recurring follow-ups, renaming files and checking completeness often take as much effort as the initial collection" | doc-collection thread, above |

### P7. Government portal downtime and design (GST, IT, MCA, GSTAT) eats deadline days and personal time
- **Who:** all firms.
- **When:** episodic, clustered at deadlines (for example 10 Jan 2025 and June 2026 for GSTAT).
- **Cost:** time, unpaid weekends, and penalty risk for clients.
- **Distinct sources:** 3.

| Date | Speaker | Quote | URL |
|---|---|---|---|
| 23 Jun 2026 | CA body (KSCAA) on the GSTAT portal | "There is no copy-paste facility or data import option within the portal." "Professionals must remain logged into the portal". Cases "have been pending for nearly nine years and involve voluminous records". | https://taxguru.in/chartered-accountant/kscaa-seeks-gstat-appeal-deadline-extension-due-portal-deficiencies.html |
| 15 Oct 2025 | Journalist (Taxscan) | MCA, IT and GST portals were inaccessible for large parts of filing days. ICSI described "ongoing, widespread difficulties". | https://www.taxscan.in/top-stories/recurring-mca-it-gst-portal-glitches-affect-ease-of-compliance-as-well-as-wlb-of-professionals-recent-cases-of-downtime-numbered-1434979 |
| 13 Jan 2025 | Journalist (Taxscan) | The outage "has once again multiplied the unsung struggles of these professionals" | Taxscan due-date article, above |

The GSTAT appeal deadline was extended from 30 Jun 2026 to 31 Jul 2026 after the portal rush [snippet] (Business Today, SCC Online). This is a new episodic load in 2026: second appeals on years-old disputes.

### P8. People: Big 4 pull, poaching of trained staff, articles harder to attract, partners doing everything
- **Who:** small and mid-sized firms (roundtable case firms had 25–50 staff).
- **When:** continuous, worst after qualification results and articleship cycles.
- **Cost:** money (wage pressure, stipend increase); time, because partners absorb non-billable roles; continuity risk from founder dependence.
- **Distinct sources:** 4.

| Date | Speaker | Quote / figure | URL |
|---|---|---|---|
| 12–13 Jun 2026 | Practising CA (roundtable prompts, Growth Summit) | "Difficulty in attracting top articled students". "High attrition—qualified staff leaving for Big 4 opportunities". "Many small practitioners feel that their firm is a poaching ground for the Big 4". "Do you function as an office boy cum accountant cum treasurer cum admin head cum CA cum advisor in your firm?" | https://www.eirc-icai.org/resource/background-material-download/326 |
| 25 Aug 2026 | Practising CA | "The firm may have employees but little independent organisational memory." "A firm that cannot function without its founder has not achieved scale." | https://taxguru.in/?p=1073090 |
| 2026 (PDF modified 13 May 2026) | ACCA India survey (1,077 India respondents, 83% students, so not practising CAs) | 81% plan to ask for a pay rise in 12 months (62% globally). 47% want to move roles in 12 months. 56% are considering switching to a different career. 53% feel overwhelmed by the pace of technology change. | https://www.accaglobal.com/content/dam/gb/policy-and-insights/reports/2026/gtt-india-2026.pdf |
| 2026 [snippet] | Regulator (ICAI draft regulations), via news | Proposed higher articleship stipend, reported up to ₹6,000 a month, tiered by city | https://studycafe.in/icai-proposes-higher-ca-articleship-stipend-under-draft-amendment-regulations-2026-monthly-pay-up-to-rs-6-000-425780.html |

### P9. Stress and burnout
- **Who:** the whole profession. The ICAI response followed a death at a Big 4 member firm, so the evidence is weighted to large firms.
- **When:** seasonal peaks (see P2), plus continuous pressure.
- **Cost:** health and retention.
- **Distinct sources:** 3.

| Date | Speaker | Quote / figure | URL |
|---|---|---|---|
| 30 Sep 2024 | Regulator (ICAI, via journalist) | ICAI set up a group on "measures to improve work-life balance and for managing stress within the profession" | https://www.tribuneindia.com/news/top-headlines/chartered-accountants-apex-body-flags-work-life-balance-concerns-sets-up-group-on-stress-management |
| 2026 | ACCA India survey (mostly students) | 53% "feel my mental health suffers because of work pressures" (51% in 2025) | ACCA PDF, above |
| 20 May 2026 | Senior tax practitioner | The GSTR-9 burden is "causing professional burnout and increasing compliance costs for businesses" | TaxGuru GSTR-9 article, above |

### P10. Too small to invest: low tech adoption, with cost as the first barrier
- **Who:** proprietorships (72.6% of firms).
- **When:** continuous.
- **Cost:** keeps the manual hours in P5 and P6 high.
- **Distinct sources:** 3, all thin.

| Date | Speaker | Quote / figure | URL |
|---|---|---|---|
| about May 2024 | Regulator (ICAI AI Committee survey, about 1,100 members) | Nearly half "have rarely or never used AI". The summary lists cost, lack of knowledge and uncertain benefits as the key barriers. | https://ai.icai.org/articles_details.php?id=20 |
| 2019 survey, cited later [snippet] | CA body (WIRC-ICAI), second-hand via CAclubindia | "less than 2% CA's in practice use practice management software" | https://www.caclubindia.com/articles/important-factors-to-consider-while-choosing-a-practice-management-software-40517.asp |
| 12–13 Jun 2026 | Practising CA (roundtable) | "Internal processes still largely manual and partner-driven" | EIRC roundtable PDF |

---

## 4. Willingness-to-pay and tool-spend signals

**Software already bought:**
- **TallyPrime:** Silver ₹22,500 one-time plus 1 year of TSS; Gold ₹67,500. TSS renewal is ₹4,500 a year (Silver) or ₹13,500 a year (Gold), all before 18% GST [snippet; vendor price list] https://tallysolutions.com/business-guides/tallyprime-total-cost-of-ownership-india/. Gold including GST is 67,500 × 1.18 = ₹79,650 [computed]. These are the prices CA offices already accept for core software.
- **GST return utility (CompuGST):** ₹7,500 a year excluding GST, ₹8,850 including, on a reseller listing [snippet; vendor listing] https://m.indiamart.com/proddetail/latest-compugst-software-multi-user-21602588430.html.
- **ICAI's own channel:** ICAI's member-benefits site (bs.icai.org) lists GST software offers (SAG Infotech, Speqta) at member rates [snippet]. ICAI is a distribution channel for practice software, alongside its own cloud PMS.

**Willingness to spend:**
- **Low ceiling for new spend:** the ICAI AI survey lists cost as the first barrier [source]. A 25–30 client firm still reconciles in Excel/VLOOKUP [source, forum].
- **Fee ceilings a tool must fit under:**
  - ASMT-10 replies list at ₹3,500–₹9,999 [snippet; vendor listings] against an ICAI minimum of ₹15,000–₹30,000.
  - ITR fees of ₹1,000–₹3,000 appear in news [source].
  - A tool priced per client must be a small fraction of these.
- **Labour substitution value:** 60–120 staff hours a month on reconciliation for a 30-client firm is about ₹7,500–₹15,000 a month of staff time [computed/estimate, see P5]. This is the most a firm could rationally pay to remove that task entirely. Actual willingness will be far lower given P1 and P10.
- **Paid tools because the portal falls short:** KSCAA says that without bulk IMS actions, large taxpayers are pushed toward paid third-party software (paraphrase of the representation).
- **Regulator pressure on low fees:** ICAI's July 2026 action against extremely low tender quotes [source] may slowly push fees up. That would raise the budget available for tools.

---

## 5. Surprises

1. **The CA forums are crowded with founders and students "researching" CA workflows.**
   - On CAclubindia in 2026, at least three threads on reconciliation and document collection were started by new accounts building tools.
   - Most substantive replies end in a sales pitch or a WhatsApp link.
   - An established member wrote: "I do not know if this is an advanced scam, I keep seeing same pattern / questions with newly created accounts." (8 Jul 2026, https://www.caclubindia.com/forum/research-how-do-ca-firms-handle-gstr-2b-reconciliation-amp-ims-not-selling-anything--615624.asp).
   - **Implication:** practising CAs are research-fatigued and suspicious of cold outreach. Forum "survey" numbers are contaminated by vendors.
2. **The worst crunch of 2025 was the calendar, not the form.**
   - BCAS's case rests on three deadlines colliding in the same six weeks: the tax audit moved to 10 Nov, GSTR-9/9C due 31 Dec, and SCN adjudication for FY 2021-22 and FY 2018-19 due 31 Dec.
   - The year before, adjudication fell in February.
   - Capacity pain moves from year to year with government date-setting.
3. **GSTR-9C no longer needs a CA certificate** [snippet], so the CA's annual-return fee has to be justified by the reconciliation work itself.
4. **Prominent practitioners are publicly telling firms to leave compliance.** The founder of a 700+ person firm says compliance fell from 90% to 10–15% of his work. Yet 72.6% of firms are proprietorships whose base is compliance.
5. **ICAI is now policing low fees through discipline** (July 2026). The race to the bottom is serious enough for the regulator to act.
6. **People per proprietorship is about 1.01** [computed]. If the ICAI count means CA members, almost all proprietorships are one person. Every hour of P5 and P6 is then the proprietor's own.
7. **GSTAT second appeals on disputes "pending for nearly nine years"** became a new 2026 workload with a hostile portal (no copy-paste, no import). No interviewee scripts we have seen ask about it.

---

## 6. Gaps (what this channel could not establish)

- **No neutral, measured hours per return or per client.** Every hour figure comes from a forum reply, an editorial or a vendor. A time-and-motion figure would need direct observation or a firm's timesheets.
- **No post-2020 ICAI fee scale, and no neutral survey of actual market fees** for GST returns, GSTR-9 or notice replies. The market prices here are vendor listings.
- **No official count of GST notices** (ASMT-10, DRC-01, DRC-01B/01C) for FY 2024-25 or FY 2025-26.
- **Firm-economics surveys unverified:** the reported "53% of firms name low fees" and "81% have fewer than 10 staff" figures came from a search summary of a WIRC-ICAI presentation that would not load. They are not included as evidence.
- **Fee collection and receivables:** only vendor blogs discuss slow fee payment. No practitioner source was found, so it is not listed as a pain.
- **Regional and tier-2/3 differences:** ICAI gives regional member counts, but there is no practice-economics data by city class.
- **Not reached (search budget exhausted):** Reddit r/CAIndia, LinkedIn posts by practising CAs, CA reactions to the 22 Sep 2025 GST rate change, the ICAI peer-review burden, and the e-invoicing threshold change. These should be the first queries in a follow-up run.
- **ACCA India figures** are 83% students, so they describe the talent pipeline, not practice owners.
