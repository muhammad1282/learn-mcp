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

No hosted report was published. These are functional checks, not new first-choice model scores.
