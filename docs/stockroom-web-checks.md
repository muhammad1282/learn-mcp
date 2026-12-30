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
