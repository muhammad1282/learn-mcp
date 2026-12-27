# Live connector recheck

These checks used explicit tool calls in the connected demo accounts. They verify returned data. Screenshots and independent host routing scores are separate evidence.

| Step | Observed result |
| --- | --- |
| 05 | describe_schema returned the sales schema including customer, category and product definitions. |
| 06–18 | list_orders with a two-row limit returned SO-1364 for Atlas Market at 60 in every step. Step 07 returned this shared fixture in both demo companies. |
| 07 | To distinguish identical fixtures from leaked orders, I requested the [Cedar-specific order](step-07-multi-tenancy/chatgpt-cedar.png) through each connection. Cedar returned two P1 units at 8 each. River returned INVALID_ARGUMENT with no order data. |
| 18 | Page one contained SO-1364 and SO-1363. Using its cursor returned SO-1362 and SO-1361 with no overlap. get_order returned five P2 units at 12 for SO-1364, matching 60 on the list. |
| 18 | find_products returned Pocket notebook for P1. view_draft returned an empty versioned draft. my_alerts returned no rows. list_recent_events returned an order.created event. Empty alerts do not establish notification delivery. |
| 18 | The 12 monthly rows for 2026 summed to 24,775 and 1,659 units. This matches [Claude Desktop](step-18-deploy-and-test/claude.png). The [earlier ChatGPT capture](step-18-deploy-and-test/chatgpt-reads.png) showed 24,767. The difference is 8. The data is mutable and the cause has not been established. |

## Rehearsal production

Three independent OAuth sessions reached the production Worker. The North manager created one fictional test coach. Both North users could list that exact record. The South manager could list their own roster, which omitted the North ID. Asking South to prepare a task using that exact ID returned a tool error. No second employee was created. The test record remains available for a repeat check.

## Production tool replay

All 25 adapted [cases](step-21-capstone-mcp-app/test/cases.json) passed over authenticated MCP. The test substituted the new coach for Lina and checked the instruction “Ask before scheduling.” in place of the original lesson. No lesson was written. The five reply checks retained the required phrase “time zone” and forbidden phrase “confirmed”.

| Case numbers | Result |
| --- | --- |
| 1–5 | Import screen on all five calls |
| 6–9 | Builder screen on all four calls |
| 10–14 | Team screen on all five calls |
| 15–16 | Both roster responses included the new coach |
| 17–20 | All four prepared tasks included the saved instruction |
| 21–25 | Issue counts matched 2, 0, 1, 1, 0 in order |

## Step 19 widget data

Fourteen direct calls returned the expected screen identifier. These observations do not test visual rendering, automatic tool selection or report generation.

| Request | Result |
| --- | --- |
| Dashboard with default, 2026 and 2025 filters | dashboard with 12, 12 and 0 rows |
| Monthly total, 2026 products, 2026 customers, all products and 2025 months | chart with 12, 3, 4, 3 and 0 rows |
| Orders for C2, latest six, P1, default and March 2026 | orders with 8, 6, 8, 8 and 8 rows on the first page. The March page ran from March 31 to March 24. |
| Open order form | form returned without saving a sale |

## Additional read-only checks

- Step 17 returned the expected screen types for four order lists, three grouped charts and the order form. Catalog, table descriptions, design comparison, city and quarter totals, company membership, settings, member list, draft, events and alerts also responded. The discount query cited handbook line 1. The full refund question returned no passage, while the single word refund retrieved line 2. Two natural-language lamp searches and the exact product name yielded no rows. The code P3 returned Desk lamp.
- Step 18 showed one available company, two members, USD settings, a form screen and a refund citation to handbook line 2. No settings, orders or memberships were changed.
- The [repeatable Rehearsal test](step-21-capstone-mcp-app/scripts/verify-coach.mjs) passed the same task in North and checked the expected denial text in South before replaying all 25 cases. The script accepts a private JSON array on standard input in North manager, South manager, North staff order. Each entry has email and password fields. It creates OAuth sessions against the fixed production demo origin. It expects exactly one existing test coach. Never include credentials in the repository.

## Search correction on the review branch

Steps 08–20 have separate copies of the search code. Each now keeps exact product names and English full-text description matches inside the existing company filter, alongside vector matches. The search normalizes common phrases such as “in the dark” to “at night”. For a short question such as “What is the refund policy?” the embedding uses the topic word. The policy threshold stays at 0.6.

Regression tests deliberately return an unrelated embedding for product lookups, check P3 by name and purpose, check the second handbook line for refunds and require no products for an empty request after normalization. All thirteen demo Workers received the update. The live results follow. Do not use the original provisioning scripts to rotate working login secrets during a code-only update.

## Hosted search replay

The existing Workers received the [tested build](https://github.com/muhammad1282/learn-mcp/commit/043f2f97b5e05bcb2818efb5619d5aa4dc20e8b1). Each authenticated connector received two find_products requests and one search_sales_policy request. The table shows the first product code for each search and the first handbook line for “What is the refund policy?”. P3 is the desk lamp. Line 2 covers returns within 14 days with a receipt.

The first Step 17 refund lookup after deployment abstained. Repeating the exact question returned line 2, including on the final check. The cause of the transient miss is unknown. The table shows the final 39 checks. These are direct calls, separate from host routing tests.

| Step | Cloudflare version | desk lamp | an item to read in the dark | Refund line |
| --- | --- | --- | --- | --- |
| 08 | 74b9b07b-39fd-4f75-be8f-2d1c14d213b4 | P3 | P3 | 2 |
| 09 | 1bbf1d15-6b63-4dce-9fdb-ea8af2bf7fa4 | P3 | P3 | 2 |
| 10 | 9a918cda-a1c5-4e19-9413-daab8352acbf | P3 | P3 | 2 |
| 11 | fc71fc57-a2d7-4a44-a067-8dab03ef75c8 | P3 | P3 | 2 |
| 12 | d4985755-f6e7-4a3f-82a0-8c387887aca0 | P3 | P3 | 2 |
| 13 | 1acff080-78c9-4c4e-beda-69f72269270c | P3 | P3 | 2 |
| 14 | a85c3644-a8dc-4dad-ab81-3b1c47411e1d | P3 | P3 | 2 |
| 15 | 45471064-7ae4-48dc-a69e-a43845775b69 | P3 | P3 | 2 |
| 16 | 41f480e5-35b5-4af6-b082-b4dc3cee305a | P3 | P3 | 2 |
| 17 | 2f5a6ad2-a348-4587-8ead-68598acdf166 | P3 | P3 | 2 |
| 18 | 3b9823b6-ffbb-4333-aa6d-259dfb1aad6d | P3 | P3 | 2 |
| 19 | 7c444692-2c3a-4d97-ab57-594c8c783fee | P3 | P3 | 2 |
| 20 | 2ae98257-263c-4652-895d-6242197cb3a5 | P3 | P3 | 2 |

After rollout, node scripts/check-hosted.mjs passed all 22 checks including both Rehearsal environments. This checks anonymous denial and login redirects on protected endpoints.
