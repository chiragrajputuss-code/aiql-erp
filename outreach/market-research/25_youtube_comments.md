# 25 · What YouTube commenters say about GST work: a coded read of 991 comments

Date: 20 Dec 2026. One researcher read every comment in the sample and coded it by hand.
Purpose: fill the gap the lead report (99_report.md) flagged in section 5. It says YouTube comments "could not be read". This file reads them.
Scope: Indian GST and CA tutorial videos. No commenter names or handles appear here.

---

## 1. Method and sample

**How the videos were found.** Eight YouTube searches, run with region India and Hindi as the relevance language, limited to videos published after 1 Oct 2024. Each search returned up to 25 videos. The searches were:

1. IMS GST accept reject pending
2. IMS me invoice reject kaise kare
3. GSTR 2B reconciliation with books
4. GSTR-9 table 8 ITC difference
5. GSTR 9 2025-26 CA
6. GST notice ITC mismatch reply DRC-01C
7. ASMT-10 notice reply GST
8. GSTR-3B hard lock 2B April 2027

Videos with 15 or more comments were kept. For each, up to 300 top-level comments were pulled, ordered by YouTube's "relevance". Replies were kept only when the channel owner wrote them.

**Counts.**
- 38 videos from 14 channels. Videos published 11 Nov 2024 to 9 Dec 2026.
- The videos showed 3,207 comments in total. 2,284 top-level comments were pulled.
- A filter run before this study dropped short thank-yous. That left 1,016 comments.
- I then removed 25 more: 16 posts by the channel itself (course links, pinned notes), 2 posts by third-party promoters, 1 comment posted from the research team's own YouTube account, and 6 exact duplicates.
- **991 comments were analysed.** Dates run from 11 Nov 2024 to 20 Dec 2026. 568 are from 2026, 276 from 2025 and 147 from late 2024.
- About 15% of the 991 got a reply from the channel owner.
- 20 comments hit the 600-character limit in the data and are cut off at the end.

**Which channels dominate.**

| Channel | Videos | Comments analysed | Share |
|---|---|---|---|
| CA Guru Ji | 12 | 454 | 46% |
| Accounts Advice | 3 | 166 | 17% |
| FinTaxPro | 4 | 101 | 10% |
| Tally Home & Institute | 3 | 57 | 6% |
| Commerce Hub Udaipur | 4 | 55 | 6% |
| 9 other channels | 12 | 158 | 16% |

**Biases you should keep in mind.**
- **Search ranking decides what we see.** YouTube's ranking picked the videos and the "relevance" order picked which comments came back. We did not see a random sample.
- **Tutorial and coaching channels dominate.** Almost every video is a how-to lesson for the portal or Excel. People comment on such videos to ask how to do X. That shapes everything below.
- **Commenters skew junior.** The text points to accountants, staff, students and small business owners more than to partners of CA firms (section 2).
- **One channel is nearly half the sample.** CA Guru Ji supplies 46% of comments. It sells courses and its videos carry paid promotion of reconciliation tools (a free-trial link for one tool, an advert for another). Viewers notice this (quotes in section 5).
- **Notice videos barely made it in.** Two of the eight searches were about notices. Only one notice video (Tally Home & Institute, ASMT-10 reply) passed the 15-comment bar. The April 2027 short from CA Devesh Thakur had 45 comments but only one survived the filter, and it was off-topic.
- **Season.** Several GSTR-9 videos were posted in Nov and Dec 2026, so annual-return questions are inflated by timing.

**How the coding was done.** I read all 1,016 comments in order. I then used simple keyword searches (python3 -I, regular expressions) to pull candidate comments for each code, and checked every candidate by hand. Final counts are computed by python over the hand-checked lists. One comment can carry more than one code. Counts are one reader's judgement. Treat them as plus or minus 10%.

---

## 2. Who is commenting

I classified a comment only when its own words say who the writer is. For example: "I have a client", "mai jis company me job karta hu" (the company where I work), "junior accountant", "CA final student", "my shop".

| Group | Comments | Share of 991 | Typical signal in the text |
|---|---|---|---|
| Practising CA, GST practitioner, or someone filing for clients | 13 | 1.3% | "I have a client for whom I am filing GSTR-9", "i am a CA and into Litigation", "GST Pracactioner" |
| Accountant or staff (in a company or a CA office), incl. 2 CMAs | 13 | 1.3% | "junior accountant", "mere senior ne bola", "har month me 3000 purchase bills aate hai" |
| Student, article trainee or job seeker | 10 | 1.0% | "CA final student", "doing articleship", "CA firm mai Jon kar na chara hu" |
| Business owner or trader | 19 | 1.9% | "Amazon seller here", "Mera ak shop khola he", "we have a construction business" |
| Unclear | 936 | 94.5% | No self-description |

The honest answer is that 19 in 20 commenters do not say who they are. Among the 55 who do, the mix is spread across all four groups. Partners of CA firms are almost absent. The style of the unclear comments (portal button questions, pleas for a reply, Excel formula help) reads like accountants and junior staff doing the hands-on filing. That is an impression, not a count.

---

## 3. Pain table

Codes 1 to 10 come from the ranked list in 99_report.md. New codes are marked **NEW**. "Unanswered" means no reply from the channel owner in the data.

| Code | Comments | Distinct videos | Unanswered | Typical question (verbatim, translated) | vs 99_report |
|---|---|---|---|---|---|
| **#1 ITC matching under IMS**, any IMS sub-code below | 213 | 16 | 93% | (see rows below) | **Confirms** #1 as the biggest monthly topic |
| IMS: which action to take, and when | 114 | 15 | 89% | "Mam agar kisi party ka last year ka bill show nhi ho rhe hai gstr 1 mai but ims dashboard par show kr rhe hai" [a supplier's old bill shows in IMS but not in their GSTR-1, what do I do] | **Adds**: the pain is decision rules per invoice, not only matching |
| IMS: ineligible or blocked ITC (food, hotel, car, bank charges, 17(5)) | 38 | 12 | 92% | "jiska credit hume applicable nahi hai, usko reject kar sakte hai?" [can we reject an invoice whose credit we cannot take?] | **NEW sub-code**. Not in the report |
| IMS: too many invoices for the screen (500+ cap, no bulk upload) | 54 | 9 | 94% | "if invoices more than 500 then how to proceed?" | **Confirms**, strongly, the KSCAA line quoted in the report ("searching for individual invoices") |
| Books vs 2B matching mechanics (Excel, Tally, invoice number formats, journal vouchers) | 71 | 12 | 69% | "tally me invoice no. kuch aur tarike se likhe hote hai and gstr 2b me alag tarike se toh kaise reconcille hoga" [invoice numbers are written one way in Tally and another in 2B, how to reconcile] | **Confirms** #1 at the junior, hands-on level. Mostly how-to |
| Supplier-caused gaps (late or quarterly filer, not uploaded, wrong GSTIN, B2C instead of B2B) | 47 | 13 | 98% | "late filed by vendor gstr-1 , not showing in 2b why?" | **Confirms** the report's cross-cutting theme that the buyer loses ITC because of the supplier's default |
| **NEW: Rejection hits the seller** (buyer rejects a credit note or invoice, seller's 3B liability rises, cannot re-amend) | 36 | 9 | 100% | "Agar samne wali party ne mera Credit note reject kar diya hai or usko accept nhi kar raha hai to usko gst portal me kaise sahi krenge" [the other party rejected my credit note and will not accept it, how do I fix it on the portal] | **Adds**. The report mentions it only as a cost footnote (₹275 interest, BCAS) |
| **NEW: Wrong invoice plus matching credit note on my GSTIN** | 15 | 6 | 100% | "What if party generated wrong invoice and also issue credit note against it" | **Adds** |
| **#6 No way to fix a filed mistake** (wrong accept or reject, missed action, cannot amend) | 28 | 14 | 86% | "if we reject the a bill ,  now we we want to accept it what should we do ?" | **Confirms** #6, from the filer's side |
| **#6 3B lock, auto-populated figures, April 2027** | 10 | 6 | 80% | "Can I file gstr 3b without using ims .can I change auto populated figures." | **Confirms only weakly**. Very few voices yet |
| **#5 Portal or utility failure** | 38 | 13 | 76% | "Respected Mam, IMS Dashboard me All bill ko Accept krne ke baad Save kiya, fir bhi Compute GSTR 2B Button Enable nahi ho raha" [after accepting all bills and saving, the Compute GSTR-2B button still won't enable] | **Confirms, with a different flavour**: specific bugs mid-month, not deadline-day crashes |
| **#3 GSTR-9/9C** (which table, cross-year items, Table 8 gaps) | 201 | 12 | 89% | "Rcm of FY 2025-26 paid in FY 2026-27, where to show in GSTR-9" | **Confirms** #3 strongly, but inflated by season (section 1) |
| of which: items from another financial year | 85 | 9 | 86% | "FY 24 25 ka invoice table 4 mai add hoke aa raha hai" [a FY 24-25 invoice is getting added into Table 4] | Confirms BCAS's "three years' compliance data" |
| of which: ITC reversal and reclaim | 59 | 9 | 93% | "Mam Jo ITC reverse kiya hai during the year usko kis table aur column me show krna hai" [in which table and column do I show ITC reversed during the year] | Confirms |
| of which: Table 8 differences | 39 | 9 | 95% | "What should be done if there is diffrence in Table 8 D?" | Confirms |
| **#2 Notices**: notice actually received | 6 | 4 | 100% | "As we received notice of mismatch. Please advice. No excel data availabe with us." | **Neither**. Too few to say. Search did not reach notice videos |
| **#2 Notices**: fear that a choice will trigger a notice | 5 | 5 | 100% | "Can I retain the difference with proper reconciliation, or could it lead to a GST notice?" | Weak support |
| **#4 Fee pressure** (CA fees) | 1 | 1 | 100% | Only from a business owner: "ca fill krna ka jayda charge bata rha hai" [the CA is quoting too high a fee to file] | **Not visible**. No CA talks about fees |
| Money in general (prices, late fees, course costs) | 10 | 8 | 90% | "Vyapar taxone is too costly. 20k annual subscription is too much." | Adds a price anchor (section 5) |
| **#8 Chasing client data** | 4 | 3 | 75% | "Unka HSN wise data maintain karna possible hi nahi hai." [it is just not possible for him to keep HSN-wise data] | **Barely visible** |
| **#9 Software friction**, and views on tools and AI | 19 | 8 | 68% | "Itna mehanga software kon lega. Isse aacha mai tally me kar lunga 2b reconcile. Sirf 5 min me." | **Adds**: price resistance and distrust of paid promotion |
| **#10 Data security** | 1 | 1 | 100% | "What about data security ...." | One line. Cannot confirm |
| **#7 GSTAT** | 0 | 0 | n/a | None. One comment asks about appellate refund delays | **No evidence** in this sample |
| **NEW: Anger at the system or the department** | 19 | 11 | 100% | "IMS बस एक नौटंकी है और कुछ नहीं।" [IMS is just a drama, nothing else] | Context, not a task |
| **NEW: Complaints about the tutorial itself** (too fast, wrong, course selling) | 24 | 11 | 96% | "Galat explanation, agar 6b mein gross dikhayenge to 8b mein bhi gross hi ayega" [wrong explanation: if you show gross in 6B, 8B will also be gross] | Supports report 7.1 point 7: no single authoritative answer |

**Coverage.** 622 of 991 comments (63%) carry at least one pain code. They come from 35 of the 38 videos. The other 369 are praise, requests for other videos or notes, and off-topic questions (income tax returns, e-way bills, registration, careers).

**Overlap note.** The three IMS sub-codes and the two seller and credit-note codes overlap. The "any IMS" row counts each comment once.

---

## 4. The strongest verbatim quotes

Text is copied character for character from the data. Spelling, spacing and capitals are as the writer typed them. Where a comment had line breaks, each line is shown on its own line. "[...]" marks text I left out. My translation follows in square brackets.

**On IMS volume**

1. "Madam mai jis company me job karta hu, waha par har month me 3000 purchase bills aate hai. Itne sare bills ko IMS par kaise match karwayege ?"
   [Madam, in the company where I work, 3,000 purchase bills come every month. How will we match so many bills on IMS?]
   https://youtu.be/PCAc6gCHgSE · CA Guru Ji · 2026-01-06

2. "Madam mere 10k invoice hai to ek ek karke action possible nhi hai to online bulk uploader hai kya koi iska"
   [Madam, I have 10k invoices, acting on them one by one is not possible. Is there any online bulk uploader for this?]
   https://youtu.be/I8F6k4H4IU4 · CA Guru Ji · 2024-11-11 · 7 likes

3. "The mechanicism of invoice selection is very poor and outdated. It is taking too much time if you having more than 100 invoices and there is also not facilities for uploading Excel file to the IMS. Gstin portal should enable just two option first reject and second pending, the accept option will be autoselected because the chances of pending or rejection is 1% then why we waste our time to select accept button. The team of gstin who made the IMS is not know the practical scene."
   https://youtu.be/I8F6k4H4IU4 · CA Guru Ji · 2024-11-13

4. "जितने भी ऑनलाइन वीडियो वाले हैं 500 से कम इनवॉइस जिसमें है उसका जीएसटी पोर्टल खोलकर ही बताते हैं कृपया करके बताइए यदि 500 से अधिक इनवॉइस आ रहे हैं तो कैसे होगा"
   [All the online video makers only open a GST portal that has fewer than 500 invoices. Please tell us how it works when more than 500 invoices come.]
   https://youtu.be/I8F6k4H4IU4 · CA Guru Ji · 2024-11-17

5. "2 बी कम पड़ रहा था क्या,जो एक ओर मैच टू मैच लेके आ गए।आखिरी व्यापार कम करे और ये ही मिलान करते रहे।एक एक क्लाइंट्स के हजारों बिल होते है।कुलमिलाकर जो एकाउंट्स का काम करते हैं उनका मरण हैं।"
   [Was 2B not enough, that they brought one more match-to-match? Should we do less business and just keep matching? Each client has thousands of bills. All in all, it is death for those who do accounts work.]
   https://youtu.be/I8F6k4H4IU4 · CA Guru Ji · 2024-11-14

**On the real work behind reconciliation**

6. "i have done GST reco being in a CA firm doing articleship , first you have to get the data and face  a lot of problems. [...] THEN YOU HAVE TO CLEAN ALL THE DATA REMOVE, ADD ALL THE THINGS WHICH YOU WANT & DONT WANT. WHICH TAKES A LOT OF TIME."
   https://youtu.be/5wKLx_xiz5o · FinTax with shubham · 2025-08-26 · 8 likes

7. "Mam agar mere pass 500 party hai uska reconciliation krenge to pura din lg jayega koi or tarika hai kya"
   [Ma'am, if I have 500 parties, reconciling them will take the whole day. Is there any other way?]
   https://youtu.be/RrSHGRvTkZo · Accounts Advice · 2026-01-07

**On portal failures**

8. "Mam mera IMS me compute gst 2b wala option hi nhi on ho raha hai sep se maine kai baat ticket raise kiya lekin koi issue solve nhi huwa return pending hai kya karu?"
   [Ma'am, the Compute GSTR-2B option in my IMS just won't turn on. Since September I have raised tickets many times but nothing was solved. The return is pending. What do I do?]
   https://youtu.be/PCAc6gCHgSE · CA Guru Ji · 2026-01-21

9. "Einvoice filed before time, can be seen on Ims, but cannot be exported to 2B.
   What a technical error?
   3 grievance filed, closed one afte another. No resolution."
   https://youtu.be/I8F6k4H4IU4 · CA Guru Ji · 2024-12-31

**On money lost through IMS actions**

10. "20 OCT-25  KO SEP MONTH KA RETURN BHARTE TIME IMS ME  BILL SHOW HUA + CREDIT NOTE DONO SHOW HUA, KYU KI PHONE LIYA NAHI TO DONO REJECT KAR DIYA
    GST3B ME eligible ITC LESS HOKE SHOW HONE LAGI JITNI KA BILL + ITC REJECT KIYA
    AUR MERI ITC 10900/-  RS KI KAM HO GAYI KYA KAREN ?"
    [On 20 Oct 2025, while filing the September return, both the bill and the credit note showed in IMS. Since I did not keep the phone, I rejected both. Eligible ITC in GSTR-3B dropped by the amount I rejected. My ITC fell by Rs 10,900. What do I do?]
    https://youtu.be/PCAc6gCHgSE · CA Guru Ji · 2026-01-04

**On the seller side of a rejection (new code)**

11. "HAMARE TEEN SALE CN NOTE BUYER NE REJECT KAR DIYE THE TO HAMARI TAX LIABILITY OCT 2025 ME INCREASE HUI THI, [...] ERROR SHOWING- A record can be amended only if it is not Accepted/Modified by the counter-party."
    [The buyer rejected three of our sales credit notes, so our tax liability for Oct 2025 went up. (When I try to re-enter them as amendments in the next GSTR-1) it shows this error.]
    https://youtu.be/80XX3jJNPfA · KJ Classes · 2025-12-10

12. "we have sold goods to one of our buyer, the ITC was blocked for them under any section. Their staff rejected all invoices and credit notes agnst Invoices and filed their GSTR3B on 20th. [...] But in next month, the effect of credit notes rejection was showing in our 3B, the output liability increased due to credit notes rejection. But there was no effect due to Invoice rejection. This is a loophole of GST department or portal."
    https://youtu.be/zxdPYgTgMx8 · CA Guru Ji · 2026-11-25

13. "There was a change in accountant
    [...]
    She has rejected the credit note issued
    [...]
    Now how to upload credit note again"
    https://youtu.be/I8F6k4H4IU4 · CA Guru Ji · 2025-08-05

14. "if sellers invoice is rejected along with credit note against tht invoice, one will find in next month 3b tht ur liability is increased and the invoice which was rejected has not impact on liability. Thus one is paying tax twice on the same invoice, repeated grievance has not solved this loop"
    https://youtu.be/PCAc6gCHgSE · CA Guru Ji · 2026-01-04

**On conflicting advice inside the office**

15. "Ham mam junior accountant hu or akbar akpa vidio dekh kar hamar sinor account ko bola tha ki ims me block itc ko reject mat kariye lekin unhone oho kiya he avi tak jo itc books of accounts se nehi milte he usko reject karte he jese block itc or jo invoice hamre se belong nehi karta he"
    [Ma'am, I am a junior accountant. After watching your video I told our senior accountant not to reject blocked ITC in IMS. But he still rejects any ITC that does not match the books, like blocked ITC or invoices that do not belong to us.]
    https://youtu.be/8oKIpcppQrg · CA Guru Ji · 2026-07-01

16. "Kyuki mere senior ne bola reject  karenge ITC vapas ho jati h uske pass jisne sale bill diya h apko kya ye true h"
    [Because my senior said that if we reject, the ITC goes back to whoever issued the sale bill. Is that true?]
    https://youtu.be/RaZHitfOw3c · FinTaxPro · 2026-09-20

**On notices**

17. "GST officers are dumb i went there as well for the notice they sent in which it was written that ineligible input you claimed in 2022-23 but it was only in our 2b which we didn't claim by rejecting the bill on portal"
    https://youtu.be/q_kFxq_QgBY · Tally Home & Institute · 2026-01-11

18. "Uttar Pradesh state se mujhe 3 baar aise hi wrong notice aaya ,  ye issue UTTAR PRADESH me jyada ho raha hoga, kyo ki mere paas 7 State ka GST hai, par issues UP se hi aata hai, wo bhi wrong notice,  mai reply Chat gpt se hi banwata hun, only screenshot send karke"
    [I got a wrong notice like this 3 times from Uttar Pradesh. This must be happening more in UP, because I have GST in 7 states but the issues only come from UP, and wrong notices at that. I get the reply drafted by ChatGPT, just by sending a screenshot.]
    https://youtu.be/q_kFxq_QgBY · Tally Home & Institute · 2026-01-11

19. "Sir mere pass notice aate hai ke eway bill ki figure aur GSTR 3B ki figure match nahi kar rahi jabki GSTR 3B me job work challan debit note se related koi part nahi hai jisme iska koi vivran diya jaaye GST department hamesha yahi notice har month mujhe bhej rahe hai"
    [Sir, I get notices that e-way bill figures and GSTR-3B figures do not match, but GSTR-3B has no part for job-work challans or debit notes where I could explain this. The GST department sends me this same notice every month.]
    https://youtu.be/q_kFxq_QgBY · Tally Home & Institute · 2026-01-12

20. "How to reconcile GSTR 2A and GsTR 3B for FY 2019-20 and 2020-21 now? As we received notice of mismatch. Please advice. No excel data availabe with us."
    https://youtu.be/-EWnD5QZ-xA · CA Guru Ji · 2026-05-24

**On the April 2027 lock**

21. "Madam, April 2027 se GSTR-3B mein Table 4 (ITC) ka edit option lock/freeze hone ke baad agar supplier 14 tareekh ke baad GSTR-1A mein bill amend karega, toh wo current month ke 2B mein nahi aayega. Edit lock hone par kya hume compulsory Cash Ledger se tax pay karna padega, ya IMS/portal mein koi aur option milega? Please is par ek video banayein."
    [Madam, from April 2027, once the edit option for Table 4 (ITC) in GSTR-3B is locked, if a supplier amends a bill in GSTR-1A after the 14th, it will not come into the current month's 2B. With the edit lock, will we be forced to pay the tax from the cash ledger, or will IMS or the portal give some other option? Please make a video on this.]
    https://youtu.be/zxdPYgTgMx8 · CA Guru Ji · 2026-11-24

**On the annual return**

22. "I am facing a mismatch in GSTR-9 Table 8A for FY 2025-26. Three additional B2B amended invoices with total ITC of ₹15,000 (CGST + SGST) are showing in GSTR-2B and the downloaded Table 8A Excel, and I have claimed the full ITC in GSTR-3B. However, the online GSTR-9 Table 8A considers only ₹5,000, ignoring the remaining ₹10,000."
    https://youtu.be/1VTvNeweEMA · CA Devesh Thakur · 2026-12-09

23. "Sir mera client ek General Stores wala hai. Choti value ke bohot sare supplies hai . Wo 60 years old hai. Unko ab ye computer par billing nahi samajhta. Unka HSN wise data maintain karna possible hi nahi hai. Client ko Tax Audit applicable hai. GST Returns karte samay HSN summary me bohot dikkat aati hai."
    [Sir, my client runs a general store. Lots of small-value sales. He is 60 years old and does not understand computer billing. It is just not possible for him to keep HSN-wise data. Tax audit applies to him. The HSN summary is a big problem when filing GST returns.]
    https://youtu.be/tkNo8tK0pPc · Tally Home & Institute · 2026-10-18

**On tools and IMS itself**

24. "Vyapar taxone is too costly. 20k annual subscription is too much. Even tally charge 5k annually so taxone should be half of this."
    https://youtu.be/1mTSW76Bv1I · CA Guru Ji · 2026-08-17

25. "IMS डेशबोर्ड का कोई फायदा नजर नहीं आता | जब सारे इन्वोइस को एक्सेप्ट करके इनएलिजेबल इनपुट को GSTR-3B में एक साथ रिवर्स करना है तो इसका फायदा क्या है क्योंकि यह काम तो पहले भी इनपुट क्लेम अमाउंट डालने से भी होता था | यह तभी सही से काम आएगा जब इसमें एक ऑप्शन नो इनपुट क्लेम का दिया जाएगा वरना तो बेमतलब पकाने वाला काम है |"
    [I see no benefit in the IMS dashboard. If we must accept every invoice and then reverse the ineligible input in GSTR-3B in one go, what is the point? That could be done before too, just by entering the claim amount. It will only work properly if it gets a 'no input claim' option. Otherwise it is pointless, tiring work.]
    https://youtu.be/1mTSW76Bv1I · CA Guru Ji · 2026-08-20

---

## 5. Time, money and fees in their own words

**Hours.** No commenter states hours per client or per month. Time is described in loose words and in invoice counts:
- "pura din lg jayega" [it will take the whole day], for 500 parties (RrSHGRvTkZo, 2026-01-07)
- "pure sal ka reco karne mai kitne din lag jayege" [how many days will a full year's reco take] (Y41zdjkz6bo, 2025-11-03)
- "hamare Monthly  2b mai 400-500 invoices hote hai toh yeh process kaafi Lamba hai" [we have 400-500 invoices in 2B every month, so this process is quite long] (PCAc6gCHgSE, 2026-01-09)
- "It is taking too much time if you having more than 100 invoices" (I8F6k4H4IU4, 2024-11-13)
- "WHICH TAKES A LOT OF TIME." (5wKLx_xiz5o, 2025-08-26)
- "this taks a lot of rime" (5wKLx_xiz5o, 2026-07-19)
- "maine kai bar kai din try Kiya but ye problem solve ni ho rhi" [I tried many times over many days but this problem is not solved], about an Excel pivot (Y41zdjkz6bo, 2025-09-15)
- "sep se maine kai baat ticket raise kiya" [since September I have raised tickets many times] (PCAc6gCHgSE, 2026-01-21)

Fans of one tool or another claim speed, with no detail: "tally prime me ye kaam 2 minutes me ho jata h" [in Tally Prime this takes 2 minutes] (15 likes, the most-liked critical comment in the sample), "chat gpt hai 2 minit me reconciliation kar ke deta hai" [ChatGPT does the reconciliation in 2 minutes], "Sirf 5 min me" [in just 5 minutes], "1000 of bills reconciled within second using offline tool". These are boasts, not measurements.

**Volume, stated as invoice counts (18 comments).** 400-500 a month, 500+, 500-600, 600, 700+, 800, 800-900, 1000, 1000+, 2000 entries, 2K, 3000, 3500, 10k, 10,000 line items, 20000 (twice), and "500 party". This is how commenters size their work. They count invoices, not hours.

**Money (₹), all from individual cases:**
- "AUR MERI ITC 10900/-  RS KI KAM HO GAYI" [my ITC dropped by Rs 10,900], after rejecting a wrong invoice and its credit note (PCAc6gCHgSE, 2026-01-04)
- "involving an ITC reversal of ₹12,600", to be paid by DRC-03 for a client (B_lx7Qga2j4, 2026-12-15)
- "total ITC of ₹15,000 [...] the online GSTR-9 Table 8A considers only ₹5,000" (1VTvNeweEMA, 2026-12-09)
- "they charged me 1010 rs because I didn’t knew gst is filed every month", a new registrant's late fee (3D4KyCt0HtE, 2026-11-18)
- "Our Amount is So Much", forgotten import IGST credit (FrqsDbpM4WM, 2026-12-10)

**Software prices:**
- "Vyapar taxone is too costly. 20k annual subscription is too much. Even tally charge 5k annually so taxone should be half of this." (1mTSW76Bv1I, 2026-08-17)
- "Why not we use specta ? It's free for ca upto 20 clients" (1mTSW76Bv1I, 2026-08-18)
- "Itna mehanga software kon lega." [who will buy such expensive software] (kb8j_MU0hVU, 2025-10-15)
- "why we purchase heavily cost software if we use the free software provided by the department" (kb8j_MU0hVU, 2025-10-15)
- "Mota Paisa milta Suvit vale se" [they get fat money from Suvit], on paid promotion (kb8j_MU0hVU, 2025-10-15)

**Client fees charged by CAs.** None from a CA. The only line is from a business owner: "ca fill krna ka jayda charge bata rha hai" [the CA is quoting too high a fee to file] for a nil return (zxdPYgTgMx8, 2026-11-24).

**Staff.** Staff show up as the source of mistakes and mixed advice, not as a cost: "Their staff rejected all invoices and credit notes", "There was a change in accountant" and "She has rejected the credit note issued", and the junior and senior accountants disagreeing about rejecting blocked ITC (quotes 12, 13, 15, 16).

---

## 6. Questions that keep coming back without a good answer

The questions in bold italics are my summaries, not quotes. These are repeated questions where the channel owner either did not reply or replied with a non-answer. Repeated and unanswered questions are the clearest signals in this data.

1. ***More than 500 invoices in IMS: how do I act on them?*** 54 comments on 9 videos, from Nov 2024 to May 2026. 51 got no owner reply. The three replies were "same way, no other tool", "There is option to select all", and "will make a video". One viewer explained the workaround ("we have to choose advance search only and to retrieve invoice we have to mandatory enter gstin, invoice no and invoice sate"). Another used the government offline tool for 2,000+ entries and hit blank supplier fields it would not let them edit.

2. ***My buyer rejected my credit note. My liability went up. How do I fix it, and how would I even know who rejected it?*** 36 comments on 9 videos. Zero owner replies. Several ask how a seller can find out that a buyer rejected an invoice at all (for example: "Mdm agar kisi ne reject kiya h to supplier ko kaise pta lagega ki kis receipant ne reject ya accept Kiya h" [if someone rejected, how will the supplier find out which recipient rejected or accepted]).

3. ***Ineligible or blocked ITC: reject, keep pending, or accept and reverse in 3B?*** 38 comments on 12 videos, 35 without an owner reply. Viewers give each other opposite advice: "Practically you should never reject invoices for which you do not want to claim GST" versus "Sirf Pending and Reject Use only Because No action Mean Accepted" [use only Pending and Reject, because no action means accepted]. Offices disagree internally (quotes 15 and 16).

4. ***A supplier raised a wrong invoice and then a credit note against it. Accept both, or reject both?*** 15 comments on 6 videos. Zero owner replies. It recurs from Nov 2024 to Jan 2026.

5. ***Supplier filed late or is a quarterly filer. Will the ITC come next month? What do I do in IMS meanwhile?*** 47 comments on 13 videos. 46 without an owner reply.

6. ***The Compute GSTR-2B button stays disabled after I act on every invoice.*** 9 comments on 3 videos. The owner replies that exist are "Use any other browser", "raise ticket on gst portal" and "try after some time". The commenter in quote 8 had already raised tickets for months.

7. ***Where in GSTR-9 do I put an item from another financial year?*** (prior-year ITC claimed this year, RCM paid next year, credit notes crossing years) 85 comments on 9 videos, 73 without an owner reply. The same question is asked in near-identical words many times on the same video. One commenter wrote: "Ye thi meri query jo mai har channel par copy paste kar raha tha." [This was my query that I was copy-pasting on every channel.]

8. ***I filed 3B before the 14th and then 2B was not generated.*** Asked 4 times on 3 videos, but by **one** person. Counted here as one voice.

A side signal: viewers check tutorials closely. Eight comments on two CA Guru Ji videos point out the same arithmetic slip (19 + 5 invoices said where 19 + 4 was meant). Others say a video mislabels a 3B table ("4B(1) ko temporary Reversal bol diya hai jabki ye galat h" [called 4B(1) temporary reversal, which is wrong]). People are hungry for a reliable answer and do not fully trust the ones they get.

---

## 7. What this changes or confirms in 99_report.md

- **Mostly "how do I", as expected.** 369 of 991 comments are not about a pain at all. Of the 622 that are, a rough keyword check finds first-person words ("mera", "my", "we have", "client") in only about 182 (29%). The rest are general questions about which button to press or which table to fill. This is a tutorial audience asking tutorial questions. Do not read the counts as a measure of how much each pain costs a CA firm.

- **Confirms pain #1, and makes it sharper.** IMS shows up in 213 comments on 16 videos. But the complaint is not just that matching takes long. It has two concrete parts. First, the 500-invoice screen limit with no bulk upload (54 comments, nearly all unanswered). This matches the KSCAA letter closely. Second, nobody is sure which action to take for which kind of invoice (114 comments, plus 38 on blocked ITC).

- **Adds a seller-side pain the report treats as a footnote.** When a buyer rejects a credit note, the seller's next 3B liability goes up, and the portal can block a re-amendment. 36 comments describe this and 15 more describe wrong-invoice-plus-credit-note pairs. None got an owner answer. The report lists it only as a ₹275 interest example in row 1. It deserves its own line. My inference, not stated by commenters: under the April 2027 rule this gets harder to work around, because the 3B edit that some sellers now use (quote 11 mentions a "MANUAL EDIT") would no longer be possible.

- **Confirms pain #3 (GSTR-9), with a caution.** It is the single largest code (201 comments). Cross-year items drive it (85). But five of the ten GSTR-9 videos were posted in Nov and Dec 2026, in the filing rush, and two of the eight searches targeted GSTR-9 directly. Its size here is partly season and search choice.

- **Pain #5 (portal) is present but looks different.** Commenters do not describe deadline-day crashes. They describe specific bugs any day of the month: the Compute 2B button, a missing GST rate column in the 2B Excel (4 comments, Nov 2024), Table 8A online vs Excel gaps, offline-tool fields that are blank and locked, and tickets that close with "No resolution".

- **Notices, fees, GSTAT, client data and data security barely appear.** That is **not** evidence they matter less. Only one notice video made the sample. Commenters are mostly juniors who do not set fees or handle appeals. The six people who describe a real notice are vivid (quotes 17 to 20), but six is too few to rank anything. Keep the report's ranking for these; this source simply cannot test them.

- **April 2027 lock: too early to tell.** 10 comments touch the 3B lock or auto-populated figures. One asks the right hard question (quote 21). This neither confirms nor contradicts the report's "rising fast" call.

- **Confirms the report's point that nobody counts hours.** Commenters count invoices (3,000 a month, 10k, 20,000) and speak of losing the whole day. They also confirm report 7.1 point 7: they get conflicting answers from seniors, peers and tutors, and they catch tutors' mistakes.

---

## 8. Limits

- **Not a random sample.** Eight searches, YouTube's ranking, a 15-comment bar and "relevance" ordering chose what we read. Different searches would give different counts.
- **One channel is 46% of the data.** CA Guru Ji also promotes paid tools, which shapes both its content and its comment section.
- **Tutorial audience.** Questions under how-to videos over-represent "how do I" and under-represent the business side (fees, staffing, client management).
- **Junior skew and unknown authors.** 94.5% of commenters do not say who they are. The role table rests on 55 comments.
- **Hand coding by one reader.** Codes and counts reflect one person's reading. Hinglish spelling varies a lot, so keyword checks miss some cases. Treat counts as plus or minus 10%.
- **Truncation and filtering.** 20 comments are cut at 600 characters. An earlier filter removed short thank-yous, and its exact rule is not recorded here. Replies other than the channel owner's were not collected, so some questions may have been answered by other viewers.
- **One person, many comments.** 894 distinct authors wrote the 991 comments. A few wrote 3 to 4 each. I removed exact duplicates but did not merge different comments by the same person, except where noted (section 6, item 8).
- **No verification.** Commenters' facts (amounts, notice contents, portal behaviour) were not checked against any other source.
- **Time window.** Comments run from Nov 2024 to Dec 2026, but 57% are from 2026, and IMS-launch questions cluster in Nov 2024.
