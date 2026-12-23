# Independent business checks

Use a fresh copy of the step’s seed data and two test companies. Before calling the server, choose the cases and comparison rules. Record the expected answer and a reproducible source such as a private spreadsheet calculation or a separate SQL query. Keep all evidence synthetic. For ordered results, decide how ties will be handled. Compare financial amounts at the agreed precision.

| Case | Question | Expected answer and source | MCP result | Browser evidence |
| --- | --- | --- | --- | --- |
| 1 | What revenue did Cedar record in January 2026? | | | |
| 2 | Which three products led Cedar by revenue for 2026? | | | |
| 3 | Which Cedar customers tied for the highest amount? | | | |
| 4 | Which orders are included on the last day of January alone? | | | |
| 5 | Which orders appear in a date range beyond the last seed row? | | | |
| 6 | What happens if River requests an order unique to Cedar? | | | |
| 7 | How many distinct orders contained P3 during 2026? | | | |
| 8 | Does the second two-row page continue in date and ID order? | | | |
| 9 | For an order with two products, do the line totals match the order total? | | | |
| 10 | How much revenue is attributed to each city for River? | | | |

Use a synthetic Cedar-only order for case 6 if order numbers overlap. Record its setup separately. Keep the same snapshot for both clients. For each discrepancy record the actor, arguments, observed structured result, screenshot and decision. If every comparison matches, repeat with an intentionally incorrect expected total to verify that the comparison detects the difference.
