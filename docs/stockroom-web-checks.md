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
