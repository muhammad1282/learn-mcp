# ChatGPT web demonstrations · 30 December 2026

These targeted checks used connected apps in ChatGPT web. The video introductions use selected screen captures from these runs with waiting time edited out. The code sections reference 6fd123f. These observations do not establish which commit each hosted Worker ran.

| Step | Action | Observed result |
|---|---|---|
| 04 | Create and retrieve one fictional callback note | The client rejected the unsupported demo tag. The follow-up tag worked. The read-back showed “Practice callback” and “Call Alex at noon”. |
| 08 | Ask about discounts and uniforms | The client cited Sales Handbook line 1 for the 8% discount limit and abstained on uniforms. |
| 10 | Read the monthly target and request a January 2026 review | The skill was unavailable. Settings and summary returned USD 2,037 against USD 5,000, a USD 2,963 shortfall. Only the fallback worked here. |
| 15 | Read the latest order event | The response reported order.created with amount 24. This read does not test notification delivery. |
| 18 | Request 2026 sales by product and switch the widget to monthly view | The table showed 1,664 units and USD 24,823. January showed 31 orders, 137 units and USD 2,037. This did not exercise list_orders pagination. |
| 21 | Check two replies in chat and repeat in the embedded My team screen | Both paths flagged the missing time zone and forbidden confirmation in “Confirmed.” The question “What time zone should I use?” passed the phrase checks. No lesson was saved. |

## Rehearsal verification

The architecture checks and two negative controls passed locally. On Node 24.24.0, the OAuth and cross-company access integration test passed, as did all 25 tests under rehearsal/test. The [protocol cases](protocol.md) are a separate suite.

These are developer checks. The [client review](client-review.html) still needs independent feedback and verdicts. This report does not count as a student defence, a Claude evaluation, or a hosted CI result.
