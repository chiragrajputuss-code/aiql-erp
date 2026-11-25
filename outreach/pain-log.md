# CA conversations: capacity, not complaints

Software is cheap to build now. Knowing which problem is worth solving is not.

CAs cannot name the big gain. Nobody asked for AI coding; they asked for better
autocomplete. A CA firm that takes 60 clients will not say "I could take 120".
It says "we are full". So the interview does not ask "what is your pain?".
It finds where hours go and where the firm's ceiling is. Then the demo on
their own file shows the problem that was hidden.

Rule from the user (25 Nov 2026): show the problem, give the solution. Hidden
problems never appear until they are solved.

## The 20-minute interview

Ask in this order. Write the answers in their words, with numbers.

**1. The firm (2 min)**
- Kitne clients hain? GST wale kitne, ITR wale kitne?
- Team mein kitne log? Kaun kya karta hai?

**2. Where the hours go (8 min)** - this is the hidden pain
- Ek client ka GSTR-1 start se file hone tak: step by step kya hota hai, kitna time?
- Same for GSTR-3B / 2B reconciliation / GSTR-9 / ITR (whichever they do).
- Mahine ke kaunse din sabse zyada pressure hota hai? Us din team kya kar rahi hoti hai?
- Pichhle 3 mahine mein kaunsa kaam dobara karna pada? Kyun?

**3. The ceiling (5 min)** - the real question
- Agar kal 20 naye clients aa jaayein, le paoge? Nahi toh kya rokega?
- Clients ko kabhi mana kiya hai? Kyun?
- Ek junior ek mahine mein kitne clients sambhal leta hai?
- Agar team ka 40% time bach jaaye, woh time kahan lagaoge? (new clients, higher fees, advisory, less overtime)

**4. Money (3 min)**
- Ek GST client se saal ka kitna fee aata hai? ITR client se?
- Abhi software pe saal ka kitna jaata hai, kaun kaun se?

**5. Then show, do not ask (2 min)**
- Run the checker on the sample, or on their file if they have one.
- Say only: "Aapki team isme kitna time lagati hai?" and let them react.

Do NOT ask "aapka pain point kya hai". Do NOT describe features before step 5.

## The pitch, in numbers (fill from their answers)

    hours per client per month  x  clients  x  staff cost per hour  = cost today
    hours saved per client      x  clients  x  staff cost per hour  = saving
    extra clients possible      x  fee per client                  = new revenue

Price the tool well below the saving. If the saving is 20x the price, the
"why pay another subscription" objection disappears on its own. If it is 2x,
the tool is not worth building for this firm.

## Scoring, per firm

| Score | Hours lost | Ceiling | Would pay |
|---|---|---|---|
| 5 | 10+ hours per client per month on manual checking | Turning clients away, or staff at the limit | Named the fee they charge; asked the price |
| 3 | 3 to 10 hours | "Could take more with effort" | Interested |
| 1 | Under 3 hours | No ceiling, plenty of capacity | Polite |

Build for a pain when 2+ firms score 12+ out of 15 independently.

## Log

| Date | Firm (city, clients, team) | Where the hours go (their words, numbers) | The ceiling | Fee per client / software spend | Score | Next step |
|---|---|---|---|---|---|---|
| 2026-11-22 | CA 1 (uncle of Abhishek) | GSTR-1: wrong HSN and cancelled GSTIN bills dropped by portal, total mismatch, team hunts bill by bill "har baar". GSTR-9 Table 8: 30-60 min per client. Manual entry from paper bills. IMS pending/reject manual, rejects by mistake. | Not asked yet | Not asked yet. Objection: "why pay different subscriptions, want everything in one tool" | 4 / ? / 4 | Waiting on rejected JSON + error zip. Ask the ceiling and fee questions. Prototype: tools/gstr1-check |
|  | Nandini Gupta (call week of 23 Nov) | | | | | Second firm for the GSTR-1 pain, if she raises it unprompted |
|  | Suraj (ITR, user's own CA) | | | | | Ask the ceiling questions for ITR season |

## What we already know is hidden
- GSTR-1 checking: the portal gives a per-record error report, but it arrives
  20 minutes after upload and most teams work from the total mismatch instead.
  Nobody asked for a pre-upload check. Shown on their file, it is obvious.
- Client ceiling: firms cap clients and call it "full". Nobody has measured
  why. This is the question every interview must answer.
