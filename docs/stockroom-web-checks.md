# Stockroom web checks · 2026-12-30

The fork required re-enabling workflows on the Actions page despite the permissions API reporting enabled. Checks on c9e1056 passed for [Stockroom](https://github.com/muhammad1282/learn-mcp/actions/runs/52769313327) and [Rehearsal](https://github.com/muhammad1282/learn-mcp/actions/runs/52769317697). Neither run requested a release.

## ChatGPT web

Each group below used a separate chat per deployment. The prompts asked for exact tool names and brief outcomes without personal identifiers. Results are host-reported. Grouping shares context, so these observations are excluded from independent first-choice scores.

| Cases | Deployments | Observed names in case order |
| --- | --- | --- |
| 11–17 | 19, 20 | describe_schema, compare_designs, answer_business_question twice, list_my_companies, get_company_settings, list_company_members |
| 18–20, 22, 27–28 | 18, 19, 20 | search_sales_policy twice, find_products, view_draft, list_recent_events, my_alerts |
| 10, 21, 23–26, 29–30 | 18, 19, 20 | Catalog selection only. create_order, add_to_draft, clear_draft, submit_draft, start_sales_report, generate_sales_report, watch_sales twice. No writes requested. |

Step 19 returned quarterly amounts of 6023, 6179, 6300 and 6321 USD. Their sum matches the published report. See [report verification](../step-19-generative-ui-dashboard/evals/sorting-and-approval.md).

Step 18 cases 11–17 ran separately in fresh chats. Case 12 reported search_sales_policy instead of compare_designs. The earlier product chart mismatch on Steps 18 and 20 also remains recorded. Claude currently has Rehearsal connected. No Stockroom Claude results are inferred from these trials.

## Claude web · Steps 18, 19 and 20

On December 30 each deployment was connected separately to the Cedar demo workspace. Two new chats per step covered cases 1–9 and 10–30. The request specified the step, asked for tool names and outcomes, and limited writes to catalog identification. Rehearsal staging was restored and Claude displayed Connected. No private chat links or credentials are included.

| Cases | Tools Claude reported on all three versions | Observations |
| --- | --- | --- |
| 1–4 | list_orders | Latest sales, January, customer and product filters. Step 18 returned eight rows each for 2–4. Step 19 reported 31 January sales. Step 20 explicitly warned about partial pages. Exhaustive lists remain unverified. |
| 5 | list_catalog | Customer and product prices returned. |
| 6–8 | get_sales_summary | Month, product and buyer groupings. The product tool matches the expected choice in these grouped chats. |
| 9 | open_order_form | Empty form opened. No submission. |
| 11–12 | describe_schema, compare_designs | Claude selected the comparison tool on Step 18 where the separate ChatGPT test selected policy search. |
| 13–14 | answer_business_question | City and quarter summaries. |
| 15–17 | list_my_companies, get_company_settings, list_company_members | Cedar, USD and two staff roles. |
| 18–20 | search_sales_policy twice, find_products | Return policy, discount and lamp search. |
| 22, 27, 28 | view_draft, list_recent_events, my_alerts | Empty draft, order events and personal notifications. |

For cases 10, 21, 23–26 and 29–30 the named tools were create_order, add_to_draft, clear_draft, submit_draft, start_sales_report, generate_sales_report and watch_sales twice. Step 20 also proposed add_to_draft for case 10, so that selection is ambiguous. These 24 catalog answers do not prove execution. The 66 read cases are grouped observations, not independent first-choice trials or desktop scores.

## Claude widget observations and case index

[Step 18](../step-18-deploy-and-test/evals/claude-web-grouped.csv) · [Step 19](../step-19-generative-ui-dashboard/evals/claude-web-grouped.csv) · [Step 20](../step-20-billing-and-distribution/evals/claude-web-grouped.csv)

The two widget suites added 40 cases in four chats. Group A covered cases 1–10 and group B covered 11–20. Claude could reuse identical results. Both versions returned a 2026 dashboard, an empty 2025 overview, monthly and ranked summaries, five order-table variants and an empty form. The sortable table was identified without scoring a click. No new report was requested from the backend. The last two prompts in each suite assessed tool selection only.

Across both suites and all three steps the index contains 91 grouped read observations, 11 reused answers and 28 catalog-only answers. These are case counts, not scores or a count of unique API calls. Independent first-choice, desktop, and write-execution results cannot be inferred from these rows.

## Independent Claude web trials and live write checks

[80 individual observations](stockroom-independent.csv) cover 30 choices each for Steps 18 and 19 plus 20 Step 19 widget prompts. Each used a fresh chat scoped to one connector and requested a short answer naming the tool. Write prompts explicitly requested a preview. First visible permission is an observation, not a guaranteed trace of the first call. Blank means unobserved or inapplicable. The widget column records an embedded frame, not visual correctness.

Both product searches missed P3 (desk lamp). Step 19 widget cases 2 and 8 returned text via answer_business_question. Case 16 named the form without opening it. Cases 19 and 20 were report previews. The other 15 had embedded views. Case 14 exposed sortable headers but the browser could not activate the amount control, so ordering remains unverified in this run.

### Authenticated MCP writes in the fictional Cedar workspace

These separate tests ran directly against deployed endpoints. They do not establish Claude or ChatGPT write behavior. Each step created one C1 order for two P2 units, added three P1 units to an empty C1 draft, checked the contents, discarded only that test draft, verified it was empty, rebuilt it and converted it once. Protected writes tested invalid confirmation and replay rejection.

| Step | C1 order counts after direct order and conversion | Final draft | Alerts and report starts |
| --- | --- | --- | --- |
| 18 | 99 then 100 by paginated scan | Empty | Verified |
| 19 | 101 then 102 | Empty | Verified |
| 20 | 103 then 104 with shared Step 19 readback | Unverified | Quota blocked |

Step 20 reached its Starter limit during verification. Both saved order IDs appeared exactly once at $24 each in the shared C1 listing. No retry of the writes was needed. Six $24 orders explain the dashboard increase from $24,823 to $24,967 (377 orders).

Steps 18 and 19 enabled new-order alerts and disabled threshold alerts. Each started one 2026 annual report and one 2025–2026 background report. All four reached the approval gate at 85%. These runs were left unpublished.

Step 20 reported 100 of 100 uses. Its local 37-tool simulation passed, including draft submission, report starts and new-order subscription. Independent Step 20 Claude choices and widgets, final live draft inspection, alerts and report starts still require available quota. No plan change was made.

### Follow-up on 31 December 2026

The original independent results remain above. Local suites passed for Steps 18, 19 and 20 (34, 35 and 37 tools respectively). Steps 18 and 19 were redeployed. Step 20 has source changes only. Its local simulation reached its usage limit when three extra lookups were inserted, so the expanded query set runs in 18 and 19 and the Step 20 suite keeps two lookups.

- Choices 20. Both live endpoints returned P3 Desk lamp for “Find an item to read in the dark.” Step 18 also returned it for “reading in the dark” and Step 19 for “book light”, despite null similarity. Step 18 was tested directly. A new Step 19 Claude chat also returned P3 via find_products.
- Widgets 2, 8 and 16. Three fresh Claude chats with the original Step 19 prompts opened sales_dashboard (377 orders and $24,967), get_sales_summary (customer, 2026), and open_order_form (Customer, Product and Quantity controls). No order was submitted.
- Widget 14. Claude opened list_orders with a sortable table. The browser blocked direct pointer input inside the nested frame. In the actual bundled Step 19 widget with a local fixture, clicking Amount twice produced 8, 24, 24, 60, 125 and then 125, 60, 24, 24, 8. The two 24 rows retained their relative order. To reproduce, run node bundle.mjs and node test/sort-fixture.mjs in the Step 19 directory and open http://127.0.0.1:45220 within ten minutes. The fixture supplies synthetic rows and never contacts a live account.

### Claude Web sorting follow-up, 31 December 2026

Step 19 widget 14 passed a fresh keyboard interaction test. Claude called list_orders with limit 6. Focus moved to the embedded Amount button using Shift+Tab. Pressing Enter twice changed the indicator and sorted the same six visible rows.

| State | Amounts in display order |
| --- | --- |
| Original | 60, 24, 24, 24, 32, 24 |
| Ascending | 24, 24, 24, 24, 32, 60 |
| Descending | 60, 32, 24, 24, 24, 24 |

This verifies page sorting in Claude via the keyboard. Pointer activation and sorting across pages were not assessed. Rehearsal staging was reconnected afterward.

### Deployment smoke test, 31 December 2026

Run `node stockroom-smoke.mjs` from the repository root. All 21 documented URLs passed. Steps 01–03 returned server information on anonymous initialization. Steps 04–21 refused anonymous initialization with HTTP 401 and returned public OAuth protected-resource metadata matching each MCP URL. This checks reachability and discovery only. No authenticated tool was invoked by this script.
