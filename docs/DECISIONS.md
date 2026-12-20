# Decisions

Date: decision. Why. Alternatives considered.

## 2026-12-16, after the simulated CA reviewer panel (design_review/ca-panel/99_synthesis.md)

The panel's CA firms were simulated personas. These decisions respond to defects it found in the code, which were checked by hand, and to how the next real interviews should be run. None of them rests on simulated "CA wants".

1. **Interview direction: the GSTR-1 checker plus a 3-question notice block.** Why: it costs about 5 minutes per interview and no code, and it lets real firms decide between "pre-upload checking" and "notice replies". Alternatives: checker only (the notice question stays unanswered), notices first (nothing built, no evidence).
2. **Retention: fix the wording now, decide on a deletion job later.** Why: nothing in the code deletes uploads at 90 days. Tables are dropped only when a connection is deleted by hand, and a 2B workspace document's table is not dropped even then. Every customer-facing "deleted after 90 days" sentence is changed to describe what really happens. Alternatives: build the deletion job now, or do both today.
3. **AI summaries: keep them, fix the masking.** Why: amounts inside the JSON sent for the LLM summary (for example `"impactRs": 410675`) were not masked, because the amount pattern needed a keyword next to the number. Fix: mask numeric amount fields before any LLM call, and say plainly that masked text goes to an LLM provider outside India. Alternative: unset the Groq key for the pilot period.
4. **Late-filer finding: fix the counting.** Why: the profile counted invoices but labelled them "periods", so 5 late bills in one month read as "late in 5 of 5 periods". Fix: count distinct return periods. Alternative: switch the finding off for pilots.

Not yet decided (see 99_synthesis.md section 7): who to interview first and whether to score segments apart (SQ-02), what counts as "use" (SQ-06), price wording (SQ-07), weekly hours and build cap (SQ-08), the 34/34 restatement (SQ-10), "run it for them" modes (SQ-11), the income target (SQ-13), and the stop rule for reviews (SQ-14).
