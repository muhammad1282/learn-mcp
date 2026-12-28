https://learn-mcp-step-19.umar050710.workers.dev/mcp

Route: FDE Hackathon
Hours: in class ___ · at home ___ · total ___

# Step 19 · Sales dashboard

This is a technical draft for the student to review. Rewrite the explanation in your own words and record your own results before submitting.

An overview combines KPIs, trend and rankings. A precise query should use a single chart or table. A fixed form is safer for entering quantities and reviewing an order. Compare those design expectations with your first and final client observations before writing a conclusion.

## Run locally

From the fork root, run `node stockroom.mjs start 19` and open [the local console](http://127.0.0.1:4519/). The MCP path is `/mcp`. Stop with Ctrl+C. Run `node stockroom.mjs test 19` to exercise the local suite. All records reset at restart. Use Alex and choose Cedar first.

Ask for the 2026 overview, then only the March orders. Select a month to drill into that period. Run all 20 widget prompts.

## Hosted API checks

The live endpoint rejected anonymous calls and returned login redirects for the Claude and ChatGPT client IDs. Login tables use the s19_ prefix on a shared D1 binding. Prefixes separate names only. An independent MCP client checked the member and admin permissions, separate company order lists, pagination, handbook search, workspace resource, order form and draft read.

## Claude Desktop widget checks

The [sales overview](claude.png) showed 24,775 USD across 369 orders in 2026. August showed 2,196 USD, 31 orders and 141 units, matching the direct dashboard query. A separate request opened the [new order form](claude-form.png) with Atlas Market, one Pocket notebook and a total of 8. The defaults stayed unchanged and no order was recorded. These screenshots cover two intents from the widget tests.

## [ChatGPT test](chatgpt.png)

The monthly sales request opened an overview with an interactive chart and product rankings. August showed 2,196 across 31 orders. A second request opened the [order form](chatgpt-form.png) with default values. No order was submitted.

## Local verification on Node 24.24.0

From the fork root, run node stockroom.mjs verify 19. The suite passed, including six Worker tests. The dashboard tests and two-company release gate passed locally.

## Student evidence

- [ ] Review the [complete step checklist](README.md#submission-checklist), repeat the tests and write down what actually happened.
- [ ] Screenshots are committed in this step's folder as `claude.png` and `chatgpt.png` (add more files if you need them, and crop out anything private), showing two different intents producing two different dashboard widgets in **Claude** and **ChatGPT**

## Reflection

- What I learned:
- What was hard, and how I got past it:
- What I will learn next on my own:

## Hosted read checks

[Direct tool results and OAuth discovery](../CONNECTED-CHECKS.md) document the read-only subset separately from the manual host evaluations.
