# Host acceptance worksheet

Run every row against the same version in a disposable company. Fill in pass, fail or unsupported, then save a reason and a redacted reference. Check the requested result, the host's choice and any display. For writes, test a refusal before the success, and verify the database effect appears only once. Reuse IDs returned in the same account. Sign out or reconnect before switching company.

| Operation | Expected behaviour | Claude web | Desktop | ChatGPT |
| --- | --- | --- | --- | --- |
| describe_schema | Explain the five normalized sales tables, columns and composite keys. | | | [Five tables with tenant keys](chatgpt-reads.png) |
| answer_business_question | Run one of ten named sales analyses. Grouped sales amounts and units only, up to 36 groups. | | [2026 sales 24,775 across 1,659 units](claude.png) | [2026 rankings, total 24,767](chatgpt.png) |
| compare_designs | Explain duplicated cities and missing items in the original spreadsheet versus normalized order lines. | | | [365 spreadsheet rows vs 375 normalized](chatgpt-reads.png) |
| list_catalog | Get product and customer codes to use in an order form. | | [P1 at 8.00](claude.png) | [P1 price 8.00](chatgpt.png) |
| list_orders | Show an orders table. Filter by date, customer or product. Pass next as cursor for the following page. | | | [Two orders and a cursor](chatgpt-reads.png) |
| get_order | Read a single order and its line prices by exact order number. | | | Pass. SO-1364 showed P2, five units at USD 12, total USD 60. [Read check](#chatgpt-web-read-check) |
| get_sales_summary | Show a chart with total sales by month, product or customer, with an optional year. | | | [12 months, total 24,767](chatgpt-reads.png) |
| create_order | Record a new sale with a customer code and distinct products. Confirm quantities before submitting. Current prices are copied. | | | |
| open_order_form | Open an interactive form so the user can review products and quantities before saving an order. | | | ChatGPT reported three products and four customers. Saving and interactive controls untested. [Read check](#chatgpt-web-read-check) |
| list_my_companies | Show companies you belong to. Reconnect to choose a different company. | | [Cedar admin](claude.png) | [Cedar admin verified](chatgpt.png) |
| get_company_settings | Show currency, fiscal year start and sales threshold for this company. | | | [USD and January start](chatgpt-reads.png) |
| update_company_settings | Admin only. Set display currency, fiscal start month and monthly sales alert amount. No currency conversion. | | | |
| invite_member | Admin only. Create a one-day staff invitation. The verified user accepts on the company picker. No email is sent. | | | |
| remove_member | Remove a regular member by membership ID from list_company_members. Admin confirmation required. | | | |
| list_company_members | Admin only. List current staff names, roles and membership IDs. | | | |
| search_sales_policy | Answer questions from the current company handbook. Cite document and line. Abstain when unsupported. | | | |
| find_products | Find catalog items by purpose or product code. Cite the matching product code. | | | [P1 Pocket notebook](chatgpt.png) |
| add_policy_document | Admin only. Replace a named policy, one short rule per line. Previous passages are removed. | | | |
| update_company_playbook | Admin only. Set target, product terms and sign-off notes as data. This changes the company skill. | | | |
| add_to_draft | Add one product to your private order draft. Expires 24 hours after the last edit. | | | |
| view_draft | See your current draft and version before changing it. | | | [Empty draft, version unverified](chatgpt-reads.png) |
| clear_draft | Discard the items in your current private draft. | | | |
| submit_draft | Save your private draft once as an order. Review prices first. | | | |
| bulk_import_orders | Admin only. Queue up to 500 simple CSV lines with header customer,product,quantity. One order per row. | | | |
| get_import_status | Read your import progress and up to ten failed row numbers and reasons. | | | |
| start_sales_report | Start a single-year report in the background. Keep its run ID for progress and admin approval. | | | |
| get_report_status | Check progress or read your saved annual report. Reports require approval to publish. | | | |
| approve_report | Admin only. Approve an awaiting sales report for publication. | | | |
| generate_sales_report | Start a report task for one to five years. More than a year requires input. Use the task handle to poll. | | | |
| answer_report | Confirm or decline your own multi-year report request. | | | |
| cancel_report | Terminate your outstanding report task by run ID. | | | |
| list_recent_events | Show recent company orders and threshold alerts. Check the sales dashboard before starting any report. | | | [One order.created event](chatgpt-reads.png) |
| watch_sales | Subscribe or unsubscribe to in-app alerts for this company. No webhooks. | | | |
| my_alerts | Read alerts delivered to your personal subscriptions. | | | Pass. Zero alerts returned. [Read check](#chatgpt-web-read-check) |
| OAuth | A fresh sign-in and explicit consent choose the right company. Revoke and retry. | | | |
| Private data | Cedar sale IDs and drafts are absent in River. Staff cannot approve. | | | |
| UI | Sort and filter a table, choose a bar and open its orders, review a form and refresh a report. | | | |
| Extensions | Check skills, task status and alert polling. Document any client fallback. | | | |
| Resilience | A second identical callback, page refresh or declined write creates no duplicate. | | | |
| Layout | Check keyboard navigation, narrow width, long labels, empty results and error feedback. | | | |

Screenshots are still needed. Keep cropped proof from the actual clients in this directory. Never capture the sign-in secret or token.

See the [direct connector checks](../LIVE-CHECKS.md) for order details, pagination, totals and alerts. The manual cells require independent client observations.

## ChatGPT web read check

28 December 2026, production practice account, Cedar. Two grouped read requests with Stockroom Step 18 selected. These observations do not count toward the fresh-chat routing scores.

The first response described five normalized tables with organization keys and compared 365 spreadsheet rows (24,499 USD) with 376 normalized rows (24,775 USD). It reported one company, two members, January fiscal start and a USD 5,000 threshold. The catalog had three products and four customers. The reading query returned P3 and the refund query cited the handbook rule of 14 days with a receipt. Twelve monthly totals covered 369 orders. The newest five included future-dated training records.

The follow-up showed SO-1364 in the order history. Five units at 12 USD agree with the 60 USD total from the first call. ChatGPT reported one order-created event for 8 USD, no alerts and an empty draft. The order form was requested without submission. Draft version and the form interaction still need confirmation.

## January sales regression

On December 28 two fresh ChatGPT web chats using the Step 18 connector received the unchanged choices-2 prompt. Both used list_orders and reported 31 orders over two pages. The first total was 2,137 and the second was 2,101. Both failed the amount check. An independent read of the two pages with limit 25 returned 31 distinct order IDs. Adding the amounts gave 2,037, consistent with get_sales_summary grouped by month for 2026. Step 19 also showed 2,137 above a table totaling 2,037.

The review branch now returns matchingCount and matchingAmount calculated by PostgreSQL before pagination. These cover the entire filter, including orders beyond a requested page limit. The tool description warns against adding totals across pages. Tests on Steps 18 and 19 compared both pages against the row sum and checked an empty filter. Both integration suites passed. The live observations predate this change. Repeat choices-2 after an approved release before marking it resolved.

## 2026-12-30 · Live Step 18 reconciliation

Three direct get_sales_summary calls for 2026 returned the following totals after summing the rows in each response.

| Group | Rows | Units | Amount (USD) | Sum of group order counts |
|---|---:|---:|---:|---:|
| month | 12 | 1,664 | 24,823 | 371 |
| customer | 4 | 1,664 | 24,823 | 371 |
| product | 3 | 1,664 | 24,823 | 378 |

The query counts distinct order IDs within each group. An order containing two products contributes once to each product. Use 371 for the order count. The seven extra product memberships do not imply seven additional orders.

January returned 31 orders, 137 units and USD 2,037. The summary agrees with the earlier independent row sum. The ChatGPT choices-2 retest remains open because these calls did not exercise the web client's pagination or answer.
