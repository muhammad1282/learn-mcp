# Independent business checks

Run `node scripts/domain-check.mjs 18` from the repository root with Node 24.24.0. The [checker](../../scripts/domain-check.mjs) reads four raw tables per company in disposable PGlite, joins them in JavaScript and computes expectations before calling the registered tools. [Expected and observed results with local timings](local-results.json) omit request and actor identifiers. This run bypasses the HTTP transport.

Compare integer cents, exact IDs, all customers tied at the maximum and descending revenue with ascending labels for ties. Use descending date then descending order ID for pages. Cases 2 and 7 use 2026. Cases 3 and 10 use the whole seed. The negative control rejected a one-cent change to January revenue.

| Case | Question | Expected answer and source | MCP result | Browser evidence |
| --- | --- | --- | --- | --- |
| 1 | What revenue did Cedar record in January 2026? | 2,037.00 | Matched locally | Pending |
| 2 | Which three products led Cedar by revenue for 2026? | Desk lamp 13,575.00 / Gel pen set 6,792.00 / Pocket notebook 4,360.00 | Matched locally | Pending |
| 3 | Which Cedar customers tied for the highest amount? | North Office alone at 8,132.00 | Matched locally | Pending |
| 4 | Which orders are included on the last day of January alone? | SO-1030 | Matched locally | Pending |
| 5 | Which orders appear in a date range beyond the last seed row? | Zero rows in 2099 | Matched locally | Pending |
| 6 | What happens if River requests an order unique to Cedar? | Owner reads order, River receives Record unavailable | Matched locally | Pending |
| 7 | How many distinct orders contained P3 during 2026? | 121 | Matched locally | Pending |
| 8 | Does the second two-row page continue in date and ID order? | SO-1364 and SO-1363 then SO-1362 and SO-1361 | Matched locally | Pending |
| 9 | For an order with two products, do the line totals match the order total? | SO-1360 totals 20.00 by both methods | Matched locally | Pending |
| 10 | How much revenue is attributed to each city for River? | Islamabad 6,825.00 / Lahore 4,346.00 / Multan 5,424.00 / Quetta 8,132.00 | Matched locally | Pending |

After all snapshot checks, the script creates a single disposable C1 order for one P1 in Cedar. It verifies a positive Cedar read before checking the specific missing-record error in River. The database is discarded when the run ends.
