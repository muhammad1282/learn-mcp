# Step 19 verification · 30 December 2026

## ChatGPT web · widgets-14

The prompt requested a sortable list of purchases from Stockroom Step 19. Opening the embedded app in its expanded view made the header controls accessible. Each check covered the same 25 visible purchases. It does not imply sorting across all pages.

| Header | Ascending check | Descending check |
|---|---|---|
| Amount | 8 through 200, matched the original 25 values sorted numerically | Exact reverse, including repeated values |
| Date | 2026-12-13 through 2026-12-31 | Non-increasing dates, same endpoints reversed |
| Customer | Atlas Market through Orchid Books | Non-increasing names, same endpoints reversed |
| ID | Matched numeric-aware string comparison, including mixed prefixes | Exact reverse of the ascending list |

## Disposable database · widgets-19 and widgets-20

Run `node bundle.mjs` then `node test/run.mjs` from the Step 19 directory. The integration suite passed with 35 registered tools. The annual and multi-year cases below run locally. Hosted previews stopped at confirmation.

- The 2026 report hid its summary while waiting. A staff member and a different company's administrator were denied even after returning their own confirmation challenges. The authorized administrator approved the report.
- The 2024–2026 task required the requester's input first. Accepting advanced to administrative review with the summary still hidden. A separate decline resulted in cancellation and no summary.
- For both approved reports, the test compared every published month with the sales summary query and reconciled product and customer totals in cents.
- The existing permission-revocation test still passed. An administrator who lost the role before the worker finished could not publish the report.

## Hosted Cedar check, 2026-12-30

The demo administrator used the hosted MCP endpoint through the OAuth test client. The 2026 report moved from queued to waiting (85%) and published (100%). Its summary remained hidden before approval. All 12 months matched the monthly sales query. Customers, products and months each summed to 2,482,300 cents. A separate session re-read the published report and verified the same totals. This does not score either chat client or its report widget.

The 2024–2026 run moved from input_required to queued after acceptance and stayed there through 45 polls and a later check. A subsequent OAuth registration returned HTTP 503 with “Worker exceeded resource limits”. Cloudflare showed that the workflow had exited after the first calculation step while the application still reported queued.

A possible timing issue occurs when confirmation arrives between the initial processing pass and its status read. The workflow now handles that queued result with another calculation before admin review. A local simulation of input_required, queued and waiting paths verified that each still waits for approval. The hosted cause remains unconfirmed. The fix was deployed to Step 19 on December 30. Restarting the existing workflow advanced the same report to admin review at 85%. The summary was hidden before approval. After approval the report reached published at 100%. The combined 2024–2026 monthly queries matched all 12 populated months exactly. Products and customers independently summed to 2,482,300 cents each. This verifies recovery without creating a second report. A restart does not reproduce the original timing condition.
