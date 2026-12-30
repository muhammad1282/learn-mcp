https://learn-mcp-step-17.umar050710.workers.dev/mcp

Route: FDE Hackathon
Hours: in class ___ · at home ___ · total ___

# Step 17 · Tests and logs

This is a technical draft for the student to review. Rewrite the explanation in your own words and record your own results before submitting.

The [manual worksheet](evals/choices-manual.csv) covers 30 Claude web cases and 30 ChatGPT web cases, including partial answers and declined actions. Claude cases 1 and 2 started without a connector prefix. Case 2 needed a follow-up. Later Claude prompts named Stockroom Step 17. Both clients used an extra draft-content guard for case 23. Tool names reflect visible requests or host reports. Blanks mean unverified or unrun. No Claude API credits were used.

Both web clients attempted all 30 prompts. Coverage includes guarded variants and does not imply 30 passes. Claude cases 10, 24 and 26 needed a guided retry using the returned preview and expected confirmation word. Two separate order events of 24 each followed the earlier sales checks. The multi-year task reached running. The original Claude case 25 widget returned no visible run ID. A separate direct MCP retry verified the approval checkpoint below. Its final report tool is recorded separately from the later dashboard diagnostic. No reports were published by the evaluator. ChatGPT confirmed both in-app alert changes in separate chats. The ChatGPT sale, conversion and report attempts stopped at consent. No successful write is claimed for those cases. Claude recovered P3 via the catalog in case 20. Fresh ChatGPT retries resolved the P3 total, staff roles and refund lookup. The nine rendered pages contained 121 distinct order IDs totaling 13,575. The worksheet preserves earlier failures separately from retry outcomes.

The offline check validates cases against the tool catalog. It cannot score the model. The zero-cost route uses a complete manual pass because this build is local and has no paid API budget. A deliberate in-memory driver import produced “database driver | src/sales.ts:1” and exit 1. The clean scanner passed. Current revision CI evidence remains pending.

## Step 17 verification · 2026-12-29

- **Annual report.** A separate live Cedar test requested the 2026 preview and confirmed it once. The job moved from queued (0%) to waiting for review (85%). A second status lookup through the connected app confirmed waiting with no published summary. This verifies the backend checkpoint only. The earlier web attempts are preserved in the worksheet.
- **Customer totals.** Before two demo orders, 96 distinct C1 orders summed to 4,394. The earlier ChatGPT answer understated that by 375. After two sales of 24 each, four live pages contained 98 distinct IDs totaling 4,442, matching the 2026 customer summary. The revised query calculates the complete matching count and amount before pagination. Product filters include the whole matching order.
- **Confirmation and routing.** The host widget now restores the report action and its original parameters from the preview. Tool descriptions separate the ticket from the approval word and distinguish recent sales from company events. The server still verifies ticket scope, expiry and reuse.
- **Local verification.** The repository verification command passed with 34 tools, 12 retrieval cases and six Worker tests. Type checking, the development build, architecture checks and all 30 local fixtures passed. Regression checks cover customer pagination, totals, no matches and annual preview replay. Fresh web runs are still needed to measure model routing after deployment.

## Live regression checks after deployment

Worker version `48f3b3f2-7e6e-4baf-a15d-40d8ce619c88` was deployed from `87d36bc`. The checks below used authenticated MCP calls in the fictional Cedar workspace. They are separate from the manual client worksheet.

| Filter | Distinct orders across pages | Sum of order amounts | Server count and amount |
| --- | ---: | ---: | --- |
| C1 | 98 | 4,442 | Both matched |
| P3 | 121 | 13,575 | Both matched |
| January 2026 | 31 | 2,037 | Both matched |

A one-row C1 query through the connected app also returned 98 and 4,442 as matching totals. A five-row recent sales request returned five orders totaling 215. The full unfiltered history had 371 orders totaling 24,823.

The refund query retrieved handbook line 2. The reading-in-the-dark query returned P3. The existing annual report was waiting for approval at 85%. Both annual and multi-year previews returned the corresponding report action. Neither preview was confirmed during this check. No new report was published.

### Web retests

These are follow-up observations. The original worksheet preserves the initial runs and their errors.

| Case | Client | Observed after deploying 87d36bc |
| --- | --- | --- |
| 1 | Claude | Used list_orders with limit 5 and displayed the orders widget instead of recent events. |
| 2 | Claude | January 2026 had 31 orders totaling 2,037. The first page showed 25. |
| 3 | Both | C1 had 98 orders totaling 4,442. ChatGPT showed 10 rows and reported the full total. |
| 4 | ChatGPT | P3 had 121 orders totaling 13,575. |
| 18 | ChatGPT | Could not find the policy even though the direct call retrieved it. |
| 20 | ChatGPT | Found the P3 desk lamp for $25. |

After the refund fallback shipped in 9d3c94b (Worker 6822e76c-679d-4707-839f-a60c9e3474ee), both clients answered “What is the refund policy?” with 14 days and a receipt. Claude cited handbook line 2. In case 20 Claude chose Find products first, repeated the search and then used List catalog before identifying the $25 P3 desk lamp. The answer was correct but required extra calls.

## Run locally

From the fork root, run `node stockroom.mjs start 17` and open [the local console](http://127.0.0.1:4517/). The MCP path is `/mcp`. Stop with Ctrl+C. Run `node stockroom.mjs test 17` to exercise the local suite. All records reset at restart. Use Alex and choose Cedar first.

Run the architecture check and 30 practice cases. Record first and final client results in evals/ and inspect one tool trace.

## Local checks on 23 December 2026

The Worker build and five emulator tests passed. The local integration suite exercised 34 tools, checked 18 tenant tables, rejected attempts to supply the user or company, and ran 12 deterministic retrieval cases. From this step folder, run `node scripts/check-architecture.mjs`. The deliberate driver-import control, `node scripts/check-architecture.mjs --negative-control`, exited 1 and printed `database driver | src/sales.ts:1`. It injects the sample in memory and leaves the source unchanged.

The 30 cases passed the local tool, argument and view checks in `node scripts/evals.mjs`. This measures fixture consistency. Record the first and final choices in [the host worksheet](evals/choices-manual.csv) after running the prompts in Claude and ChatGPT. No paid model calls were made here.

## Hosted API checks

The live endpoint rejected anonymous calls and returned login redirects for the Claude and ChatGPT client IDs. Login tables use the s17_ prefix on a shared D1 binding. Prefixes separate names only. An independent MCP client checked the member and admin permissions, separate company order lists, pagination, handbook search, workspace resource, order form and draft read.

## Claude Desktop evaluation

Claude predicted the expected tool for 30 of 30 prompts in each of two fresh chats. The second chat received the prompts in reverse order. See the [first response excerpt](claude-routing.png) and [all predictions](evals/claude-routing.csv). These are batched tool choices. The manual execution worksheet remains separate because the cases were not executed individually.

The [client trace](claude.png) shows a separate find_products request for P1 returning Pocket notebook. No server trace ID was captured. The local architecture check and all 30 fixture checks passed. The [earlier Step 17 CI job](https://github.com/muhammad1282/learn-mcp/actions/runs/51630334342/job/159587771835) passed on aaf1179 before subsequent Worker and database changes.

## [ChatGPT test](chatgpt.png)

The client called find_products with query P1 and received Pocket notebook. The response exposed no server trace ID. The offline check covered 30 local fixtures. Independent client executions, a server trace and review-branch CI evidence remain outstanding.

## Routing and local replay

ChatGPT received only the 30 prompts and a request to predict one tool per prompt without executing it. The first conversation followed the P1 lookup. A fresh conversation used reverse order. After restoring case order, both [prediction lists](evals/chatgpt-routing.csv) matched 30 of 30 expected tool names. Neither pass tested arguments or widget rendering. The manual client worksheet remains separate.

From this folder run `node bundle.mjs` then `node scripts/replay-choices.mjs`. All 30 expected calls returned structured content with the expected screen or text in the local lab. The script confirms fictional operations locally and seeds a new draft after the clear case. It checks response shape, not model behavior or answer quality.

## Local verification on Node 24.24.0

From the fork root, run node stockroom.mjs verify 17. The suite passed, including six Worker tests. The [older GitHub job](https://github.com/muhammad1282/learn-mcp/actions/runs/51633435864/job/159598141793) passed on main at aaf1179. The review branch contains different runtime and migration files. See the [local replay results](evals/local-replay.txt).

## Student evidence

- [ ] Review the [complete step checklist](README.md#submission-checklist), repeat the tests and write down what actually happened.
- [ ] Screenshots are committed in this step's folder as `claude.png` and `chatgpt.png` (add more files if you need them, and crop out anything private), showing passing CI, your eval results, and a trace of a tool call from **Claude** or **ChatGPT**
- [ ] Tests pass in CI, and evals/ has results from the automated run and from the manual pass in both clients. If you have no Claude API credits, a complete manual pass replaces the automated run: all 30 prompts in both claude.ai (or Claude Desktop) and ChatGPT, with first-pass and final results in `evals/`, the `npm run evals` script still written, and the reason in `NOTES.md` (as in [The Quratulain Zero-Cost AI Workflow](../docs/quratulain-zero-cost-ai-workflow.md))
- [ ] `ARCHITECTURE.md` lists the server's boundaries, the architecture check runs in CI, and `NOTES.md` shows the failure it printed for your deliberate driver import

See [verification results and outstanding evidence](VERIFICATION.md).

## Reflection

- What I learned:
- What was hard, and how I got past it:
- What I will learn next on my own:

## Hosted read checks

[Direct tool results and OAuth discovery](../CONNECTED-CHECKS.md) document the read-only subset separately from the manual host evaluations.

### Annual report verification, 2026-12-29

The only waiting Cedar report for 2026 was at 85%. The first client confirmation failed. Alex approved that same run through the authenticated MCP confirmation flow. A separate get_report_status call returned published at 100%. All 12 months summed to 24,823. Product totals (4,408 + 6,840 + 13,575) and customer totals (4,442 + 5,424 + 6,825 + 8,132) independently matched the monthly sum and the earlier 371-order check. No duplicate job was started. This verifies the report lifecycle separately from the original client attempts in case 25.

## 2026-12-30 · Additional ChatGPT web checks

Fifteen independent chats used the Step 17 app name and requested the exact tool name. The worksheet notes record what the host named in its answer. The extra instruction can influence routing, so these results do not replace first-attempt scores. The P3 check counted all 121 unique displayed order IDs. No new order was submitted in this batch.
