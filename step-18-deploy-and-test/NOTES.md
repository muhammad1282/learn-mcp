https://learn-mcp-step-18.umar050710.workers.dev/mcp

Route: FDE Hackathon
Hours: in class ___ · at home ___ · total ___
Defence video: pending

# Step 18 · Release practice

This is a technical draft for the student to review. Rewrite the explanation in your own words and record your own results before submitting.

Each environment has separate resources and secrets. The CI deployment jobs are opt-in. A release requires a known previous build, a compatible database schema, reviewed test outcomes and permission. A local build cannot demonstrate a successful production release or rollback.

## Run locally

From the fork root, run `node stockroom.mjs start 18` and open [the local console](http://127.0.0.1:4518/). The MCP path is `/mcp`. Stop with Ctrl+C. Run `node stockroom.mjs test 18` to exercise the local suite. All records reset at restart. Use Alex and choose Cedar first.

Read RELEASE.md. Run the local build and use MANUAL-TEST.md to practise a release and rollback before any public run.

## Local checks on 23 December 2026

The Worker build and five emulator tests passed. The local integration suite exercised 34 tools, checked 18 tenant tables, rejected attempts to supply the user or company, and ran 12 deterministic retrieval cases. From this step folder, run `node scripts/check-architecture.mjs`. The deliberate driver-import control, `node scripts/check-architecture.mjs --negative-control`, exited 1 and printed `database driver | src/sales.ts:1`. It injects the sample in memory and leaves the source unchanged.

The 30 cases passed the local tool, argument and view checks in `node scripts/evals.mjs`. This measures fixture consistency. Record the first and final choices in [the host worksheet](evals/choices-manual.csv) after running the prompts in Claude and ChatGPT. No paid model calls were made here.

## Hosted API checks

The live endpoint rejected anonymous calls and returned login redirects for the Claude and ChatGPT client IDs. Login tables use the s18_ prefix on a shared D1 binding. Prefixes separate names only. An independent MCP client checked the member and admin permissions, separate company order lists, pagination, handbook search, workspace resource, order form and draft read.

## [Claude Desktop check](claude.png) on 2026-12-27 UTC

Cedar showed the admin role and P1 at 8.00. Claude and a fresh ChatGPT connector query agreed on all three 2026 rows. Desk lamps, gel pen sets and notebooks contributed 13,575 + 6,816 + 4,384 = 24,775 across 543 + 568 + 548 = 1,659 units. The earlier ChatGPT screenshot (committed 2026-12-27) differs by 8 and one unit. The checks did not establish the cause. These three reads cover part of the worksheet. Deployment promotion and rollback remain unverified.

## [ChatGPT test](chatgpt.png)

The connected client verified Cedar, returned P1 at 8.00 and ranked 2026 sales. The three amounts sum to 24,767 across 1,658 units. This read-only check covers only part of the cross-client plan.

## Additional read checks

[Seven read-only calls](chatgpt-reads.png) returned results. The monthly summary and the previous product ranking both total 24,767. The [worksheet](MANUAL-TEST.md) records observed results only. Unchecked operations and other clients remain open.

## Local verification on Node 24.24.0

From the fork root, run node stockroom.mjs verify 18. The suite passed, including six Worker tests. The local two-company release gate passed with its negative controls. Hosted rollback remains unverified.

## Student evidence

- [ ] Review the [complete step checklist](README.md#submission-checklist), repeat the tests and write down what actually happened.
- [ ] Screenshots are committed in this step's folder as `claude.png` and `chatgpt.png` (add more files if you need them, and crop out anything private), showing your production server passing the cross-client test plan in **Claude** and **ChatGPT**

- [ ] Complete the [required defence](../SUBMITTING.md) for this checkpoint.

See [verification results and outstanding evidence](VERIFICATION.md).

## Reflection

- What I learned:
- What was hard, and how I got past it:
- What I will learn next on my own:

## Hosted read checks

[Direct tool results and OAuth discovery](../CONNECTED-CHECKS.md) document the read-only subset separately from the manual host evaluations.
