# 01 Register: claims, assumptions, baseline drift

Panel: simulated CA firms reviewing AcctQAI and its go-to-market plan. Written 2026-12-16.
Subject: `00_subject.md`. Baseline: `outreach/90-day-verdict.md`, `outreach/pain-log.md`, `outreach/meetings/2026-11-22-ca-meeting-1.md`, `outreach/ca-outreach-playbook.md`, `outreach/THE-COMPLETE-IDEA.md`, `outreach/field-notes/field-note-01.html`, `demo-firm/README.md`, `CLAUDE.md`.

**Simulation warning.** The CA personas in this panel are SIMULATED. Any "CA wants X" anywhere in this panel is a hypothesis to test in a real interview. It is never evidence. The only customer evidence is one interview (CA1), and one CA is a signal, not proof.

**Number tags.** [measured] = from the measured facts given to the panel. [verified] = checked on the web, URL given. [computed] = arithmetic shown. [estimate] = a labelled guess. [claim] = quoted from the subject or baseline and not verified.

**Area keys.** smallgst = small GST-heavy proprietor CA firm, Tier-2 city. midfirm = mid-size multi-partner firm (audit + GST + ITR). notices = young CA doing notices, litigation and advisory. techfirm = tech-forward metro firm already paying for GST tools.

---

## 0. Facts checked for this register

| # | Fact | Tag | Source | What it changes |
|---|---|---|---|---|
| F1 | From the July 2025 tax period, GSTR-3B liability auto-filled from GSTR-1/1A/IFF cannot be edited. Corrections go through GSTR-1A before 3B. | [verified] | https://www.taxmann.com/post/blog/gstr-3b-tax-liability-to-be-non-editable | A wrong GSTR-1 now costs more, because 3B follows it. GSTR-1A is a correction route, which may make a dropped bill less painful (see ASM-063). |
| F2 | GSTR-1 Table 12 Phase-III: HSN is chosen from a dropdown, Table 12 is split into B2B and B2C, and value checks were added. Sources give different start dates (Jan, Feb, Apr or May 2025). | [verified] | https://www.taxmann.com/post/blog/hsn-dropdown-table-13-mandatory-in-gstr-1 ; https://taxguru.in/goods-and-service-tax/gstn-implements-phase-iii-table-12-gstr-1-1a-april-2025.html | The portal now checks HSN harder at entry. It is still open whether JSON uploads fail in the "silent drop, totals mismatch" way CA1 described (ASM-002, ASM-004). |
| F3 | The rate change from 22 Sep 2025 has two main slabs, 5% and 18%. There is also a 40% rate for luxury and sin goods, and some items stay at other rates (for example 3% on some handicraft jewellery, 12% on some bricks). Tobacco has a reported transition. | [verified] | https://www.ey.com/en_in/technical/alerts-hub/2025/09/cbic-issues-notifications-giving-effect-to-the-recommendations-made ; https://www.business-standard.com/economy/news/gst-council-adopts-two-rate-structure-with-exemptions-125090301624_1.html | "Two-slab" is a simplification. The demo data is built on 5/18 only (demo-firm/README L17), so real files will contain rates the demo never tested (ASM-008). |
| F4 | Days from 16 Dec 2026 to the 28 Feb 2027 verdict: 15 + 31 + 28 = 74 days, about 10.6 weeks. | [computed] | | This is the whole runway for interviews, real files, monthly use and payment. |
| F5 | Days from 16 Dec 2026 to the GSTR-9 FY25-26 due date of 31 Dec 2026: 15 days. | [computed] | due date as given in context [claim] | A GSTR-9 Table 8 build now misses this season (ASM-017). |
| F6 | Planted problems: 34 (GSTR-1) + 18 (checkable 2B/duplicate) + 2 (17(5)) = 54, which matches the stated total of 54. | [computed] from [measured] | | It is unclear whether "bill entered twice" is inside the 18 or not caught at all. Open question Q-033. |

---

## A. Claim register

Kind: fact | forecast | positioning | plan. "Implicit" means the subject depends on it without saying it.

| ID | Statement | Source | Kind | Area | Evidence given |
|---|---|---|---|---|---|
| CL-01 | AcctQAI is a GST checking tool for Indian CA firms that works on the files Tally and the GST portal already produce | subject L9 | positioning | smallgst | Product description only |
| CL-02 | The CA team uses it, every decision stays with the CA, it never replaces a CA, and the client report goes out under the firm's name | subject L9; owner decision | positioning | midfirm | Owner rule; the PDF carries the firm name [claim] |
| CL-03 | The GSTR-1 pre-upload checker is built and works | subject L12 | fact | smallgst | 34/34 planted, 0 false flags, generated data only [measured]. 0 real files [measured] |
| CL-04 | The checker is a single local HTML page that uploads nothing | subject L12; context | fact | techfirm | Design statement; no independent network audit cited |
| CL-05 | The checker reads portal JSON, Excel and Tally XML (beta) | subject L12 | fact | smallgst | Generated files only; Tally XML is marked beta |
| CL-06 | The checker names the bills and HSN lines the portal will drop or flag: cancelled buyer GSTIN, mistyped GSTIN, short or unknown HSN, CGST+SGST on an inter-state sale | subject L12 | fact + forecast (predicts portal behaviour) | smallgst | CA1's description of the mechanism (meeting L13-20); planted cases. The cancelled-GSTIN status is marked by hand (README L69-71) |
| CL-07 | The checker is not inside the main app yet | subject L12 | fact | techfirm | Missed the 15 Dec milestone (verdict L32) |
| CL-08 | Per-client, per-month GL vs GSTR-2B reconciliation in the web app flags suppliers who never filed (ITC at risk) | subject L13 | fact | midfirm | 18/18 checkable planted, 60 findings, none without a planted cause [measured]; generated data |
| CL-09 | It recognises habitual late filers and advises "expected next period, do not reject in IMS" | subject L13 | fact + advice | smallgst | Planted late filer on demo data [claim README] |
| CL-10 | It finds bills in 2B that are not in the books, with "ask the client; book it, or reject in IMS" | subject L13 | fact + advice | midfirm | CA1's correction led to the relabel (meeting L37-41) |
| CL-11 | Duplicate payment detection works | subject L14 | fact | midfirm | Inside the 18/18 [measured]. A bill entered twice appears only as a month-level total difference [measured] |
| CL-12 | A practice page shows all clients and their findings | subject L15 | fact | midfirm | None beyond the description |
| CL-13 | A client "Health Check" PDF goes out under the CA firm's name, with draft vendor follow-ups | subject L16 | fact | midfirm | None beyond the description |
| CL-14 | Plain-English and Hindi queries over Tally, Zoho Books or uploaded ledgers | subject L17 | fact | techfirm | None in the subject; the CLAUDE.md pipeline description only |
| CL-15 | Hosted on AWS Mumbai; names and amounts masked before any LLM call; uploaded tables deleted after 90 days | subject L18 | fact | techfirm | Design (CLAUDE.md "Tokenisation is always Layer 0"); not audited |
| CL-16 | Not built: GSTR-9 Table 8, 17(5), OCR, IMS screen, 3B, notice reply, filing, 2B-to-client attach in the UI | subject L20-28 | fact | notices | 17(5): 0/2 caught [measured] |
| CL-17 | Only a loader script attaches a 2B to a specific client today | subject L28 | fact | midfirm | README L86-88: through the app, a second client's 2B for the same month "stops the investigation" [claim] |
| CL-18 | CA1: GSTR-1 totals mismatch on trading clients with 400-500 HSN lines [claim] and about 100 buyers [claim]; it "happens every time" | subject L31 | fact (one interview) | smallgst | One interview. No minutes measured for this step |
| CL-19 | CA1: GSTR-9 Table 8 takes 30-60 minutes per client [claim] | subject L32 | fact (one interview) | midfirm | One interview |
| CL-20 | Paper bills are entered into Tally by hand | subject L33 | fact (one interview) | smallgst | One interview |
| CL-21 | IMS accept and reject are decided by hand; genuine invoices are sometimes rejected by mistake | subject L34 | fact (one interview) | notices | One interview; frequency not measured |
| CL-22 | CA1's firm asked its software vendors to fix the upload problem and nobody did | subject L35 | fact (hearsay) | techfirm | Which vendors is not known (meeting L56-57 open) |
| CL-23 | CA1's objection: "Why pay for one pain point, why pay different subscriptions, I want everything in one tool" | subject L36 | fact (one interview) | techfirm | One interview; "everything" undefined (meeting L64-65) |
| CL-24 | Plan step 1: interview 10 CA firms on minutes per client and where the hours go | subject L40 | plan | smallgst | 1 done by 16 Dec [claim]; target was 5 by 1 Dec (verdict L30) |
| CL-25 | Interview tools: a Hindi "hours" deck, a one-page field note, a 15-min demo on the generated 8-client practice | subject L40 | plan | smallgst | Deploy and demo load not verified [measured] |
| CL-26 | Plan step 2: run one real client month, with the checker on the CA's laptop and the app with the firm's permission | subject L41 | plan | midfirm | 0 real files so far [measured] |
| CL-27 | Plan step 3: offer to "run it for them" | subject L42 | plan | smallgst | Playbook onboarding flow (L124-131) |
| CL-28 | Pitch: "one client's whole month in one place" (GSTR-1 pre-check, 2B vs books with IMS guidance, duplicates, client report) | subject L43 | positioning | techfirm | Built from CA1's "one tool" objection |
| CL-29 | Build option: the GSTR-1 checker inside the app ("one login") | subject L45 | plan | techfirm | CA1 objection; verdict milestone 15 Dec |
| CL-30 | Build option: GSTR-9 Table 8, due 31 Dec 2026 | subject L46 | plan | midfirm | CA1's 30-60 min [claim]; 15 days left [computed F5] |
| CL-31 | Build option: a client-specific 2B upload screen | subject L47 | plan | midfirm | README L86-88 bug |
| CL-32 | The 90-day verdict on 28 Feb 2027 is scored on interviews, real files tested, monthly users, payers | subject L48 | plan | midfirm | The verdict file's decision rule uses only payers and monthly users (verdict L15-19) |
| CL-33 | (implicit) GSTR-1 pre-upload checking is the strongest and most common pain to lead with | subject plan + L31 | forecast | smallgst | CA1 only; pain-log score 4/?/4 [claim], below the 12/15 build bar |
| CL-34 | (implicit) Bundling GSTR-1 + 2B + duplicates + report answers the "one tool" objection | subject L43-45 | forecast | techfirm | No firm asked yet |
| CL-35 | (implicit) A 15-min demo on generated data persuades a firm to share or run a real file | subject L40-41 | forecast | smallgst | None |
| CL-36 | (implicit) Firms will give permission to put a real client month into the hosted app | subject L41 | forecast | techfirm | None; the playbook's opening ask avoided client data on purpose (L36) |
| CL-37 | (implicit) Firms carry hidden hours they call "the work", and saving them is worth paying for (the capacity thesis) | verdict L5-9; pain-log L5-12 | forecast | midfirm | CA1 described pain as "the work" (field note); no ceiling or fee asked |
| CL-38 | (implicit) The product is ready for a real client month (deploy live, demo loads, 2B attach works) | subject L11-18 | fact (implied) | midfirm | Deploy and demo load unverified [measured]; 2B attach UI not built |
| CL-39 | (implicit) The owner can run firms' months by hand and verify every finding | subject L42; playbook L29 | plan | smallgst | Owner is a software engineer, not a CA |
| CL-40 | (implicit) 3+ firms can be paying by 28 Feb 2027 | verdict L17 | forecast | midfirm | 0 paying, 0 monthly users [claim, scoreboard 29 Nov] |
| CL-41 | (implicit) Existing tools (Tally Prime, Clear, Suvit, GSTHero, Gen GST, Marg, Busy, Zoho, the offline tool) do not already catch these GSTR-1 problems before upload | subject L35 | forecast | techfirm | CA1 hearsay only |
| CL-42 | (implicit) The findings will be correct on real client data | subject L11-14 | forecast | notices | Generated data only; 0 real files [measured] |
| CL-43 | (implicit) The IMS guidance ("do not reject", "reject in IMS") is safe advice a CA can act on | subject L13 | forecast | notices | None |
| CL-44 | (implicit) Notice and litigation work can be left out of scope for now | subject L26 | positioning | notices | Field note question A shows the owner suspects notices matter |
| CL-45 | (implicit) Hindi support fits Tier-2 and Tier-3 Hindi or Gujarati speaking firms | subject L17, L40; context | positioning | smallgst | There is no Gujarati; the demo firm is in Gujarat |
| CL-46 | GST context: 5% and 18% slabs since 22 Sep 2025, IMS live, GSTR-1 due on the 11th, 2B on the 14th, GSTR-9 due 31 Dec 2026 | context; README L17-19 | fact | smallgst | Partly verified: a 40% rate and other rates also exist [verified F3] |
| CL-47 | Known gaps: 17(5) 0/2, a bill entered twice not named | measured facts; README L83-85 | fact | notices | [measured] |
| CL-48 | Client data is never stored or used beyond the analysis the firm asked for, and never stored without explicit consent | context; owner decision | positioning | techfirm | Conflicts with 90-day table retention (CL-15); see C-17 |

---

## B. Assumption register

LB = load-bearing (if false, the subject must change). Each assumption has its own question (Q-nnn has the same number as ASM-nnn), answerable by the owner, a real CA or a cheap test.

### B1. smallgst: small GST-heavy proprietor firm, Tier-2

| ID | Assumption | Stated / implicit | Source | LB | Supports | What breaks if false | Question |
|---|---|---|---|---|---|---|---|
| ASM-001 | The GSTR-1 total-mismatch problem (bad HSN, cancelled buyer GSTIN) is common across many GST-heavy firms, not just CA1's trading clients | implicit | subject L31, plan L43 | yes | CL-18, CL-33 | The lead pitch has no pain behind it; the "one place" pitch loses its first item | Q-001: "Pichhle 3 mahine mein kitni baar GSTR-1 upload ke baad total match nahi hua? Kis client mein?" (count per month, per firm) |
| ASM-002 | The portal silently drops bad lines and bills and shows only a total mismatch, with no usable list | stated | meeting L13-20 | yes | CL-06 | If the portal names the bad records, the checker only saves a re-upload round, which is a much smaller saving | Q-002: Ask a firm to show the last mismatch screen and the portal error report for that upload. What exactly did the portal say? |
| ASM-003 | Teams do not use the portal's per-record error report or the offline tool's validation, or those do not help | implicit | pain-log L73-75 | yes | CL-06, CL-41 | Same as ASM-002. The checker competes with a free government feature | Q-003: "Upload ke baad 'error report' download karte ho? Usme bill ka naam aata hai?" |
| ASM-004 | The HSN dropdown and validation changes of 2025 [verified F2] have not already removed the wrong-HSN failure for JSON or offline-tool uploads | implicit | F2 | yes | CL-06 | Half of the GSTR-1 pain (HSN) may be gone already; only the GSTIN half is left | Q-004: Cheap test: upload a JSON with one invalid HSN to a test or own GSTIN return in draft and note what the portal does |
| ASM-005 | The checker's 34/34 on generated data [measured] carries over to the portal's real behaviour on real files | implicit | measured facts | yes | CL-03, CL-06 | False flags or misses on a CA's first real file end trust (playbook L29) | Q-005: On the first real rejected file, how many of the lines the portal dropped did the checker name in advance, and how many did it flag wrongly? |
| ASM-006 | Real Tally XML, Excel and JSON exports from Tier-2 firms parse without hand fixing | implicit | subject L12 ("beta") | yes | CL-05 | The CA's first try fails at file load, before any finding | Q-006: Collect 3 real exports (any firm, scrubbed is fine) and log how many load cleanly with no manual change |
| ASM-007 | Firms will mark cancelled buyer GSTINs by hand (from Search Taxpayer), because the checker cannot learn the status itself | implicit | README L69-71 | yes | CL-06 | Cancelled GSTIN is CA1's pain #2. If the firm must look it up anyway, the checker saves little for that pain | Q-007: "Har mahine buyers ka GSTIN status kaise check karte ho? Kitne buyers, kitna time?" |
| ASM-008 | Demo data on 5% and 18% only [claim README L17] is close enough to real files that carry 40%, 3%, 12%, nil-rated and old-rate credit notes [verified F3] | implicit | README L17; F3 | no | CL-46, CL-35 | False flags or missed lines on real files with other rates | Q-008: In a real client's last 3 months of GSTR-1, which rates appear, and how many old-rate credit notes? |
| ASM-009 | Firms want the fix at upload time, not at entry time in Tally (which is what CA1 proposed) | implicit | meeting L29-30 | yes | CL-33 | The right product could be a Tally-side check, which the verdict rules count as a "new direction" | Q-009: "Galat HSN ya GSTIN kab pakadna chahoge: Tally mein entry ke time, ya upload se pehle? Kyun?" |
| ASM-010 | The minutes lost on each GSTR-1 mismatch are big enough to pay to save | implicit | subject L31 | yes | CL-33 | "Happens every time" with 10 minutes lost is a nuisance, not a purchase | Q-010: "Last mismatch theek karne mein kitne minute lage? Kisne kiya?" (minutes and role) |
| ASM-011 | Checking hours, not entry from paper bills, are where a small firm's capacity goes | implicit | subject L33; pain-log | yes | CL-20, CL-37 | The hours interview will point to data entry (OCR, not built). That leaves nothing to sell under "evidence before features" | Q-011: "Ek client ke mahine ke kaam mein data entry kitne ghante, checking kitne ghante?" |
| ASM-012 | English screens plus Hindi queries are enough for Hindi and Gujarati speaking teams | implicit | subject L17; context | no | CL-45 | Juniors who do the work may not use English screens; Gujarati firms are left out | Q-012: "Team ke juniors software kis bhasha mein chalate hain? Report kis bhasha mein chahiye?" |
| ASM-013 | Proprietor CAs will give 20 minutes of interview plus a 15-minute demo, outside filing peaks (11th, 20th, December GSTR-9) | implicit | subject L40 | yes | CL-24 | Interviews slip, so every later count slips | Q-013: Track: of the next 10 asks, how many give a slot within 7 days, and which dates they refuse |
| ASM-014 | Warm intros will keep producing interviews fast enough: 1 done by 16 Dec against a target of 5 by 1 Dec [claim] | implicit | verdict L30, L42 | yes | CL-24 | 10 interviews need about 1 a week for 74 days [computed F4: 9 more / 10.6 weeks ≈ 0.85 per week], and the pipeline has produced 1 in about 4 weeks [estimate] | Q-014: How many CA asks were sent between 22 Nov and 16 Dec, and how many replied? |
| ASM-015 | Firms will let a non-CA outsider "run it for them" on a client's month | stated | subject L42; playbook L124-131 | yes | CL-27, CL-39 | The plan's real-file step depends on it; the local checker is the fallback | Q-015: "Agar main aapke saamne aapke laptop pe chalaun, ya aap file bhejo: kaunsa theek lagega? Kaunsa bilkul nahi?" |
| ASM-016 | Once shown, a firm will run the local checker by itself every month (the verdict's "used without being asked") | implicit | verdict L21; subject L41 | yes | CL-03, CL-32 | "Firms using monthly" stays at zero even after good demos | Q-016: After the first run, does the firm run it again before the next 11th without a reminder? (watch, do not ask) |
| ASM-050 | The owner has enough weekly hours for 9 more interviews, hand-run client months, verification, the in-app build and outreach in 74 days | implicit | context; F4 | yes | CL-24, CL-27, CL-39 | Something drops. History shows outreach is what drops (COMPLETE-IDEA §11.5) | Q-050: The owner writes down hours per week available until 28 Feb, and hours per hand-run client month after the first one |
| ASM-054 | The Hindi hours deck and the field note help get interviews, and are not a substitute for sending asks | implicit | subject L40 | no | CL-25 | More assets, same interview count | Q-054: Of replies so far, how many came after the field note was sent versus a plain message? |
| ASM-058 | A generated practice (Gujarat-based, made-up clients) is realistic enough that a CA trusts the demo | implicit | README | no | CL-35 | The CA spots unreal patterns and discounts the whole tool | Q-058: Ask the CA after the demo: "Kya isme kuch nakli laga?" |
| ASM-060 | Enough clients file monthly. Small clients on the quarterly QRMP scheme [estimate: turnover up to Rs 5 Cr, to verify] file GSTR-1 quarterly or use IFF | implicit | verdict "monthly" | no | CL-32 | A small firm's real use may be quarterly for most clients | Q-060: "Aapke GST clients mein kitne monthly, kitne quarterly (QRMP) hain?" |
| ASM-063 | Because of the 3B lock [verified F1], a dropped GSTR-1 line costs more; GSTR-1A as a correction route does not remove the pain | implicit | F1 | no | CL-33 | If firms just fix dropped bills in GSTR-1A, the mismatch is a smaller nuisance | Q-063: "Upload ke baad bill drop ho jaaye toh GSTR-1A mein theek karte ho, ya dobara upload?" |

### B2. midfirm: mid-size multi-partner firm (audit + GST + ITR)

| ID | Assumption | Stated / implicit | Source | LB | Supports | What breaks if false | Question |
|---|---|---|---|---|---|---|---|
| ASM-017 | GSTR-9 Table 8 is a wide, paid-for pain, and a build can be useful this season | stated (build option) | subject L46; CA1 | yes | CL-19, CL-30 | 15 days to the due date [computed F5]. A build now earns no use until the next annual cycle, and breaks "build only what a real file proved" | Q-017: "Is saal GSTR-9 kitne clients ka, kitne ho gaye, Table 8 ka difference kaise nikaalte ho? Agle saal ke liye kya chahiye?" |
| ASM-018 | Saved checking minutes turn into capacity a firm values (more clients, higher fees, less overtime) | stated | verdict L5-9; pain-log L28-32 | yes | CL-37 | Firms say "nice" and keep the same staff, clients and fees. There is no money to share | Q-018: "Agar team ka 40% time bach jaaye, kahan lagaoge?" (pain-log question, still unasked) |
| ASM-019 | Firms can and will give honest per-step minutes in an interview | implicit | subject L40 | yes | CL-24, CL-37 | Numbers are guesses, so the pitch maths (pain-log L46-48) is fiction | Q-019: Ask for minutes on the last real client, not "usually". Cross-check with a second staff member where possible |
| ASM-020 | The client ceiling is set by checking hours, not by hiring, staff turnover, client acquisition or fee pressure | implicit | pain-log L28-31, L76-77 | yes | CL-37 | The capacity pitch misses the real constraint | Q-020: "Agar kal 20 naye clients aayein, le paoge? Nahi toh kya rokega?" (not asked of CA1 yet) |
| ASM-021 | The practice page fits how mid firms assign clients to juniors (several users, roles, review by a partner) | implicit | subject L15 | no | CL-12 | Partners cannot see who did what; the tool stays with one person | Q-021: "Client kaun junior karta hai, partner kab review karta hai? Software mein ye dikhna chahiye?" |
| ASM-022 | Pilots can run with the owner attaching 2B by loader script, and the in-app bug (a second client's 2B for the same month stops the investigation) will not hit a pilot | implicit | README L86-88 | yes | CL-17, CL-26 | Any firm that tries two clients alone hits a broken run on day one | Q-022: Cheap test: upload 2B for two demo clients for the same month through the app, as a CA would. Does the second run complete? |
| ASM-023 | The production deploy and demo account work for a live demo (unverified [measured]) | implicit | measured facts | yes | CL-25, CL-38 | The 15-minute demo fails in front of the CA; trust lost | Q-023: The owner logs in to production as the demo account and runs one investigation end to end before the next interview |
| ASM-024 | Firms want a client-facing Health Check PDF under their name | implicit | subject L16 | no | CL-13 | The report is ignored; the time spent on branding was wasted | Q-024: "Client ko ye report bhejoge? Ya sirf apni file ke liye rakhoge?" |
| ASM-025 | Output is good enough to go into working papers without rewriting | implicit | playbook L97 | no | CL-08, CL-13 | Partners re-do it, so no time is saved | Q-025: "Ye output aapki working-paper file mein as-is jaayega, ya dobara banana padega?" (playbook question) |
| ASM-026 | GST-practice CAs see payment data, so duplicate-payment checks are useful to them | implicit | subject L14 | no | CL-11 | Firms that get only purchase registers cannot use it; the "whitespace" claim (COMPLETE-IDEA §5) is irrelevant to them | Q-026: "Clients ka bank / payment data aapke paas aata hai, ya sirf purchase register?" |
| ASM-027 | Firms hold the client's ledger and 2B every month (they keep the books or get the Tally data) | implicit | subject L13 | yes | CL-08 | Firms that only get summary figures cannot run 2B vs books | Q-027: "Kitne clients ka Tally data aapke office mein hai, kitne sirf summary bhejte hain?" |
| ASM-028 | Firms have a monthly rhythm in which the tool fits (monthly filers, monthly 2B on the 14th) | implicit | verdict "monthly" | yes | CL-32, CL-40 | The verdict counts "monthly users" and the real cadence may be quarterly or annual | Q-028: "Is tool ko mahine ke kaunse din chalaoge? Har client ke liye, ya sirf problem wale ke liye?" |
| ASM-029 | One partner can decide to pay quickly, before 28 Feb | implicit | verdict L34 | no | CL-40 | Partner sign-off pushes payment past the verdict date | Q-029: "Software kharidne ka faisla kaun karta hai, aur kitna time lagta hai?" |
| ASM-053 | The owner will not drift into building (in-app checker, GSTR-9, 2B screen) at the cost of interviews | implicit | COMPLETE-IDEA §11.5; verdict rule 2 | yes | CL-29, CL-30, CL-31 | Building replaces conversations, which the verdict file names as the failure mode | Q-053: Weekly, write the hours spent building and the hours spent on CA conversations side by side |
| ASM-055 | CA1's words ("one tool", "har baar") will hold for other kinds of firm | implicit | subject L31-36 | yes | CL-23, CL-33 | The pitch is tuned to one firm | Q-055: Ask the next 3 firms the same opening without mentioning GSTR-1. Do they bring up the same pain themselves? |
| ASM-062 | The GSTR-9 deadline is a useful hook for outreach before 31 Dec | implicit | subject L46 | no | CL-30 | After 31 Dec the hook is gone, and during December CAs are busy | Q-062: How many replies came to the GSTR-9 hook since November? |
| ASM-064 | Interviews and real files tested count toward the verdict | implicit | subject L48 | no | CL-32 | The verdict rule uses only payers and monthly users (verdict L15-21). Interviews do not move the row | Q-064: The owner confirms in writing which counts decide the row on 28 Feb |

### B3. notices: young CA in notices, litigation and advisory

| ID | Assumption | Stated / implicit | Source | LB | Supports | What breaks if false | Question |
|---|---|---|---|---|---|---|---|
| ASM-030 | Findings that had zero unexplained results on generated data [measured] will be correct on real books | implicit | measured facts | yes | CL-42 | One wrong rupee figure presented as fact ends the firm's trust (playbook L29) | Q-030: On the first 5 real client months, what share of findings did the CA accept as correct after checking? |
| ASM-031 | The IMS advice ("expected next period, do not reject"; "reject in IMS") is safe, and the firm will not carry the blame if it is wrong | implicit | subject L13 | yes | CL-09, CL-43 | A wrong "keep pending" leads to lost credit or interest, and the CA blames the tool | Q-031: "Tool kahe 'pending rakho', aur supplier kabhi file na kare: zimmedari kiski? Aap kya dekhna chahoge pehle?" |
| ASM-032 | Missing 17(5) blocked credit (0/2 [measured]) does not undermine an "ITC check" report | implicit | measured facts | no | CL-47 | A report that says "ITC checked" but misses a blocked credit looks negligent in a notice | Q-032: "17(5) wala blocked credit aap kaise pakadte ho abhi? Report mein 'ye check nahi hua' likhna kaafi hai?" |
| ASM-033 | Showing a bill entered twice only as a month total difference [measured] is acceptable | implicit | README L84-85 | no | CL-47 | The CA still hunts bill by bill, which is the pain the product sells against | Q-033: The owner states whether the planted "bill entered twice" is counted in the 18/18, then asks a CA: "Total difference dikhe par bill na dikhe, kaam ka hai?" |
| ASM-034 | Notice reply work can wait | implicit | subject L26 | no | CL-44 | The highest-fee GST work (notices) goes to another tool; field note question A was never answered | Q-034: "GST notice ke reply mein kitna time law mein, kitna purana data dhoondhne mein jaata hai?" |
| ASM-035 | Evidence rows are enough to defend a position in front of an officer | stated | playbook L142; CLAUDE.md principle 6 | no | CL-42 | The output does not help in a dispute, so it is not worth much to a notices CA | Q-035: "Is evidence ko notice ke reply mein lagaoge? Kya missing hai?" |
| ASM-036 | CAs will see the product as "computed, not generated", even though it also sells LLM-written plain-English and Hindi queries | implicit | COMPLETE-IDEA §8; subject L17 | no | CL-14 | Firms lump it in with "AI tools" and distrust the numbers | Q-036: Show both features; ask "Inme se kis pe bharosa karoge, kis pe nahi?" |
| ASM-037 | The free "run it for them" offer and the owner (not a CA) handling client files fit the firm's confidentiality duties and professional rules | implicit | playbook L12-15 | no | CL-27 | Careful firms refuse on professional grounds, not on product grounds | Q-037: "Client data bahar ke kisi ko dikhane se pehle aap kya karte ho? Client se permission, NDA, kuch aur?" |
| ASM-038 | CAs send follow-ups to a client's vendors (the draft vendor follow-ups) | implicit | subject L16 | no | CL-13 | Feature unused; or the client, not the CA, chases vendors | Q-038: "Supplier ne file nahi kiya toh supplier ko kaun bolta hai: aap ya client?" |
| ASM-051 | The owner, a non-CA, can correctly verify every GST finding before a CA sees it | implicit | playbook L29; COMPLETE-IDEA §8 | yes | CL-27, CL-42 | Wrong findings reach CAs; or verification needs a CA's hours, which the owner does not have | Q-051: Can a friendly CA check the owner's verification of the first 2 real months, and how many corrections did they make? |
| ASM-056 | Nobody will treat this simulated panel's output as customer evidence | stated | subject L6 | no | CL-24 | Roadmap built on made-up CA opinions | Q-056: Every item taken from this panel into the plan gets a real-interview question attached before any build |
| ASM-057 | Interviews from friends and family give honest signal (CA1 is a relative of the owner's friend) | implicit | pain-log L68 | no | CL-18, CL-23 | Polite "will use it" that never becomes use (CA1's yes was conditional, meeting L52-54) | Q-057: Of the next 5 interviews, how many are with strangers? Compare their scores with the warm ones |

### B4. techfirm: tech-forward metro firm already paying for GST tools

| ID | Assumption | Stated / implicit | Source | LB | Supports | What breaks if false | Question |
|---|---|---|---|---|---|---|---|
| ASM-039 | Paid GST tools (Clear GST, Suvit, GSTHero, Gen GST and others) do not already validate HSN and buyer GSTIN status before GSTR-1 upload | implicit | subject L35 | yes | CL-41 | The lead feature is a commodity; the firm already pays for it | Q-039: "Aap kaunsa GST software use karte ho? Usme upload se pehle buyer GSTIN cancelled ka check aata hai?" Also a cheap desk test: read 3 vendors' current feature pages |
| ASM-040 | A bundle wins over best-of-breed even though 2B reconciliation is free or cheap elsewhere (Optotax and SPEQTA free, HelloBooks Rs 4,999/yr [claim playbook L18]) | implicit | subject L43; playbook rule 2 | yes | CL-28, CL-34 | The bundle's middle item is worth Rs 0 to a firm that already has it | Q-040: "2B reconciliation abhi kis tool se karte ho, kitna dete ho, kya kami hai?" |
| ASM-041 | "Everything in one tool" means GSTR-1 check + 2B + report inside AcctQAI, not filing, 3B, ITR, billing and practice management | implicit | meeting L60-65 | yes | CL-23, CL-29 | AcctQAI never files (owner decision), so it can never be "one tool". The objection stays | Q-041: "'Ek tool mein sab' matlab kaunse kaam? List bataiye." |
| ASM-042 | Firms will put client books into a hosted app run by a solo non-CA founder | implicit | subject L41 | yes | CL-36 | Only the local checker gets used; the app's 2B and duplicate checks never see real data | Q-042: "Client ka ledger online tool mein daalne se pehle aapko kya dekhna hai: kahan store hota hai, kab delete, kaun dekh sakta hai?" |
| ASM-043 | Masking before the LLM is complete, and LLM calls to providers outside India (CLAUDE.md: Groq, Anthropic) are acceptable to firms | implicit | CLAUDE.md; subject L18 | no | CL-15 | A firm asks "does anything leave India?" and the honest answer is "masked text does" | Q-043: The owner lists every external call the app makes during an investigation, and asks a firm whether masked text going abroad is acceptable |
| ASM-044 | Keeping uploaded tables for 90 days fits "never stored without explicit consent" | implicit | subject L18; owner decision | no | CL-15, CL-48 | A trust claim that contradicts what the app does | Q-044: Does the upload flow ask for consent to keep data for 90 days, in plain words, before upload? |
| ASM-045 | A tech-forward firm can check that the local checker uploads nothing (no network calls, no outside scripts or fonts) | implicit | subject L12 | no | CL-04 | "Uploads nothing" is taken on faith; one stray network request breaks the claim | Q-045: Cheap test: open the checker with the network turned off, then with the browser network tab open, and log every request |
| ASM-046 | Tally Prime's own GST features (2B reconciliation, GSTIN and HSN validation) do not already cover these checks for Tally-heavy firms | implicit | COMPLETE-IDEA §7 | yes | CL-41 | Firms already paying for Tally renewals get it at no extra cost | Q-046: "Tally ka GSTR-2B reconciliation aur GSTIN validation use karte ho? Kahan fail hota hai?" |
| ASM-047 | Firms will pay a named price. Baselines disagree: Rs 25-40k per firm per year [claim playbook] vs Rs 15-30k tiered [claim COMPLETE-IDEA]; the verdict counts even Rs 500 [claim] | implicit | verdict L22; playbook L21-22 | yes | CL-40 | There is no price in the subject, so the 15 Jan ask has nothing to ask for | Q-047: "Ye kaam aapki team ke liye karne ka, saal ka kitna denge: 5 hazaar, 15, 30?" (ask after the real-file run) |
| ASM-048 | Firms' current software spend leaves room for one more line item | implicit | pain-log L36 | yes | CL-40 | "Why pay another subscription" wins | Q-048: "Abhi software pe saal ka kitna jaata hai, kaun kaun se?" (unasked of CA1) |
| ASM-049 | Plain-English and Hindi queries help the pitch, not distract from it | implicit | subject L17 | no | CL-14 | The demo time goes on a feature no firm asked for | Q-049: After the demo, ask "In mein se kaunsi cheez kaam ki lagi?" and note whether queries are named |
| ASM-052 | The owner's cash covers 74 days with no revenue and no paid data (no GSP, no bulk GSTIN API) | implicit | context | no | CL-40 | Automated GSTIN status (ASM-007) needs paid access; without it the cancelled-GSTIN check stays manual | Q-052: The owner writes the monthly cash limit for tools and APIs until 28 Feb |
| ASM-059 | The local checker lets a firm "test a real file" without handing data to the owner, so privacy does not block the GSTR-1 test | implicit | subject L41 | no | CL-03, CL-32 | If the firm still wants the owner to run it, privacy is back as the blocker | Q-059: "Ye file aap khud apne laptop pe chalaoge, ya chahoge main saath baithun?" |
| ASM-061 | The checker can move "inside the app" (one login) and still upload nothing, by processing in the browser | implicit | subject L45; owner decision (stays local) | yes | CL-29 | "One login" and "local, no upload" conflict. One of them must give | Q-061: The owner decides in writing: does "inside the app" mean the same browser-only processing behind a login? Then test it with the network tab (as in Q-045) |
| ASM-065 | Free "run it for them" and free use now will not set the firm's expected price at zero | implicit | subject L42; verdict L34 | yes | CL-27, CL-40 | The 15 Jan money ask meets "it was free" | Q-065: At the first free run, say the future price out loud and log the reaction word for word |

**Count:** 65 assumptions [computed: 21 smallgst + 17 midfirm + 12 notices + 15 techfirm = 65], each with one question.

---

## C. What the subject drops or contradicts from the baseline

| # | Baseline says | Subject says or omits | Reference | Why it matters |
|---|---|---|---|---|
| C-1 | Milestones: 5 interviews by 1 Dec; checker proven on CA1's real file by 7 Dec; checker inside the app by 15 Dec | 1 interview; 0 real files [measured]; checker not in the app. Missed milestones are not mentioned | verdict L30-32; subject L12, L30 | The plan is behind its own schedule, and the subject is silent on it |
| C-2 | The verdict row depends only on payers and monthly users | "Scored on four counts" including interviews and files tested | verdict L15-21; subject L48 | Interviews alone cannot move the verdict (ASM-064) |
| C-3 | "Build only what a real file proved"; build when 2+ firms score 12+/15 | Three build options weighed with 0 real files and one firm scored 4/?/4 | verdict L59; pain-log L62, L68; subject L44-47 | Each build option breaks the owner's own rule |
| C-4 | Ask for money by 15 Jan | No price and no money ask in the plan | verdict L34, L61 | Nothing to put in front of a firm on 15 Jan (ASM-047) |
| C-5 | Price: Rs 25-40k per firm, unlimited clients (playbook) vs Rs 15-30k tiered by clients (COMPLETE-IDEA) | No price | playbook L21-22; COMPLETE-IDEA L116 | The two baselines disagree and the subject settles nothing |
| C-6 | COMPLETE-IDEA's close is a findings guarantee; the playbook forbids it to CAs as a contingent fee (misconduct) | Silent | COMPLETE-IDEA L117; playbook L12-15 | Risk that old copy gets reused with a CA |
| C-7 | "Never lead with GST checks, they are free elsewhere"; COMPLETE-IDEA: lead with duplicate payments | Pitch leads with GSTR-1 and 2B; duplicates third | playbook L17-18; COMPLETE-IDEA §5; subject L43 | The bundle's middle item may be worth Rs 0 (ASM-040) |
| C-8 | Competitors named: Optotax, SPEQTA, HelloBooks, Tally reconciliation; audit tools LedgerVision, CORAA, Audcrix | Context list leaves out Optotax, SPEQTA, HelloBooks and the audit tools | playbook L18, L54 | The free 2B tools are the closest substitutes |
| C-9 | "Engine works end to end on real files", "~Rs 1.3L found on one sample month" | 0 real client files tested [measured] | COMPLETE-IDEA L20, L124 | One of the two is wrong. A "real file" claim must not reach a CA |
| C-10 | The CA does not feel the pain, the client does; pitch protection plus new billable revenue (charge clients for a health check) | Pitch is the CA's own hours and capacity; the "billable health check" angle is gone | COMPLETE-IDEA L42; pain-log | Two theories of why a CA pays; only one is being tested |
| C-11 | Test SME-direct in parallel | Dropped | COMPLETE-IDEA L44, §11.2 | Consistent with the owner's never-bypass-CAs rule, so this is a closed decision, not a gap |
| C-12 | Tax-audit-time questions (Clause 44, 40A(3), audit tools) in every message | GST only | playbook L52-57, L113 | The midfirm's audit season pain is not explored |
| C-13 | CA1's own fix: catch bad HSN and GSTIN at entry in Tally | Omitted | meeting L29-30 | The right place for the check may not be at upload (ASM-009) |
| C-14 | CA1's objections: "notice will tell us anyway"; "unclaimed ITC can be claimed later, 3B auto-fills from 2B" | Omitted | meeting L34-41 | These are the objections the pitch must answer, and they are missing from the subject |
| C-15 | Open premise: the portal's per-record error report exists; does CA1 use it? | Omitted | pain-log L73-75 | Core to the GSTR-1 value (ASM-002, ASM-003) |
| C-16 | Uploading 2B through the app for a second client in the same month "stops the investigation" | Softened to "only a loader script does this today" | README L86-88; subject L28 | Plan step 2 ("the app with the firm's permission") hits this bug (ASM-022) |
| C-17 | Owner rule: never store client files without explicit consent; context: data never kept beyond the analysis | "Uploaded tables are deleted after 90 days" | subject L18; context | 90-day retention needs explicit consent (ASM-044) |
| C-18 | LLM providers in CLAUDE.md are Groq and Anthropic; playbook answer: "stored in India" | "Hosted on AWS Mumbai" | CLAUDE.md env; playbook L138; subject L18 | Masked text leaves India. Correct the residency wording (ASM-043) |
| C-19 | Interview rule: never describe features before the show step | Plan step 4 is a feature-bundle pitch | pain-log L42; subject L43 | Pitching first contaminates the hours data |
| C-20 | Field note asks how much of a GST notice reply is just finding old data | Notice support "not built", not explored | field note Q A; subject L26 | Notices may be the higher-value pain (ASM-034) |
| C-21 | "The one metric: Rs found per client book" | Verdict uses payers and monthly users | COMPLETE-IDEA L110; verdict | Rupees found is not tracked anywhere in the plan |
| C-22 | Risk: "not sticky, month-end tool" | Plan depends on monthly use | COMPLETE-IDEA §11.4 | Directly tests ASM-016, ASM-028 |
| C-23 | Demo data uses 5/18 "two-slab" rates | Real rates also include 40%, 3%, 12% and others [verified F3] | README L17 | Real files may surprise the checker (ASM-008) |

---

## D. Index

### D1. Claims per area

| Area | Claims | Count |
|---|---|---|
| smallgst | CL-01, 03, 05, 06, 09, 18, 20, 24, 25, 27, 33, 35, 39, 45, 46 | 15 |
| midfirm | CL-02, 08, 10, 11, 12, 13, 17, 19, 26, 30, 31, 32, 37, 38, 40 | 15 |
| notices | CL-16, 21, 42, 43, 44, 47 | 6 |
| techfirm | CL-04, 07, 14, 15, 22, 23, 28, 29, 34, 36, 41, 48 | 12 |
| Total | | 48 |

### D2. Load-bearing assumptions per area

| Area | Load-bearing | Count / total in area |
|---|---|---|
| smallgst | ASM-001, 002, 003, 004, 005, 006, 007, 009, 010, 011, 013, 014, 015, 016, 050 | 15 / 21 |
| midfirm | ASM-017, 018, 019, 020, 022, 023, 027, 028, 053, 055 | 10 / 17 |
| notices | ASM-030, 031, 051 | 3 / 12 |
| techfirm | ASM-039, 040, 041, 042, 046, 047, 048, 061, 065 | 9 / 15 |
| Total | | 37 / 65 |

Note: the notices area has few load-bearing assumptions because the subject has mostly left notices out of scope. That is a choice (ASM-034) and not proof that notices do not matter.

### D3. Top 10 load-bearing assumptions

| Rank | ASM | In one line | Cheapest test |
|---|---|---|---|
| 1 | ASM-001 | The GSTR-1 mismatch pain is common beyond CA1 | Q-001 in the next 3 interviews, without naming GSTR-1 first (Q-055) |
| 2 | ASM-002 / 003 | The portal gives no usable list of dropped lines, and teams do not use its error report | Q-002: see one real mismatch screen and error report |
| 3 | ASM-039 / 046 | Paid tools and Tally do not already catch this before upload | Q-039 plus a 30-minute desk read of vendor feature pages |
| 4 | ASM-005 | The checker's demo accuracy holds on a real file | Q-005 on CA1's rejected file (milestone 7 Dec, missed) |
| 5 | ASM-014 | Enough interviews can be had: 9 more in 74 days [computed] from 1 in about 4 weeks | Q-014: count asks and replies to date |
| 6 | ASM-042 | Firms will put client books into the hosted app | Q-042 in every interview |
| 7 | ASM-047 | Firms will pay a named price | Q-047 after the first real-file run; set the price before 15 Jan |
| 8 | ASM-041 | "One tool" means something AcctQAI can be without filing | Q-041: ask for the list |
| 9 | ASM-050 | The owner has the hours for interviews, hand-runs, verification and building | Q-050: write the weekly hours down |
| 10 | ASM-023 | The production deploy and demo account work | Q-023: one end-to-end run on production before the next demo |

Just outside the top 10: ASM-007 (cancelled GSTIN status is marked by hand), ASM-022 (2B attach bug), ASM-061 ("one login" vs "local, no upload").
