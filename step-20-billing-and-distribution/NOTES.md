https://learn-mcp-step-20.umar050710.workers.dev/mcp

Route: FDE Hackathon
Hours: in class ___ · at home ___ · total ___

# Step 20 · Test billing

This is a technical draft for the student to review. Rewrite the explanation in your own words and record your own results before submitting.

Units belong to the whole company and reset by UTC month. Signed, deduplicated checkout events select the plan through a stored session mapping. An old event cannot undo cancellation. Local checkout never charges money and a redirect never grants access. For hosted proof use Stripe test mode only. No real customer or directory submission is needed.

## Run locally

From the fork root, run `node stockroom.mjs start 20` and open [the local console](http://127.0.0.1:4520/). The MCP path is `/mcp`. Stop with Ctrl+C. Run `node stockroom.mjs test 20` to exercise the local suite. All records reset at restart. Use Alex and choose Cedar first.

Open Plan. Check usage after calling a tool. Review the simulated upgrade and run the automated cancellation and quota checks.

## Hosted API checks

The live endpoint rejected anonymous calls and returned login redirects for the Claude and ChatGPT client IDs. Login tables use the s20_ prefix on a shared D1 binding. Prefixes separate names only. The hosted get_my_plan call returned the starter plan. The deployment uses STOCKROOM_BILLING=disabled. Checkout and signed webhook delivery still need a Stripe test account. To enable test billing, unset STOCKROOM_BILLING, configure PRICE_MAP for the test plans, supply STRIPE_KEY and STRIPE_WEBHOOK through Worker secrets, and redeploy. Use the /stripe webhook path. Keep all secret values out of Git.

## [Claude Desktop usage check](claude.png)

The Starter plan showed 7 of 100 units. A single find_products lookup returned P1, Pocket notebook. The next get_my_plan showed 8 of 100. This confirms one metered read. The later quota check below covers the hosted limit. The hosted upgrade is unverified. No checkout was opened.

## [ChatGPT test](chatgpt.png)

The get_my_plan widget showed an active Starter plan in test mode with 7 of 100 units used. This is a baseline. The post-upgrade check remains outstanding.

## Local verification on Node 24.24.0

From the fork root, run node stockroom.mjs verify 20. The suite passed, including six Worker tests. The quota test accepted 100 of 101 concurrent one-unit requests and reset for the next month. A simulated signed checkout changed one company to Team while the other remained Starter. Invalid signatures, duplicate events, cancellation and stale events were tested locally. No Stripe payment was made.

## Hosted limit and regression checks, 31 December 2026

The updated Worker deployed with checkout disabled. The active Starter plan reported 100/100 before deployment. A subsequent view_draft call returned "Usage unavailable" and get_my_plan still returned 100/100. No upgrade, meter reset or additional order was attempted. This verifies refusal at capacity. It does not establish whether the draft is empty. Independent Claude trials, live search and widget retests, alert changes and report starts remain to be checked after renewal. Each report start costs 20 units, so reserve 40 for both before running other trials.

Local test, test:worker (six tests), evals (50 fixtures) and typecheck passed. The new isolated meter test checked that a declined report leaves 19 units usable, zero-cost reads work at 100, and a new UTC month starts at zero. These are simulated periods, not evidence of a live upgrade or renewal.

## Hosted renewal and Cedar report checks, 1 January 2027

Starter returned active with 0/100 used after the December limit. The live connector returned an empty private draft and matched "Find an item to read in the dark." to P3 Desk lamp. New order alerts returned true and monthly target alerts returned false. The meter then showed 4/100. Neither connector report prompt completed confirmation.

A separate authenticated demo run started both reports once. Both tools rejected a wrong confirmation word and a replay. The 2026 annual report reached waiting at 85%. The 2025-2026 run reached input_required at 0%, the range confirmation gate. The meter showed 48/100 after starts and status checks. After confirming only the years with answer_report on that same run, the multi-year report also reached waiting at 85%. Starter usage was then 52/100. Both runs stopped before approve_report. No publication, checkout or plan change. These are live API checks, separate from independent web-client selection trials.

## Student evidence

- [ ] Review the [complete step checklist](README.md#submission-checklist), repeat the tests and write down what actually happened.
- [ ] Screenshots are committed in this step's folder as `claude.png` and `chatgpt.png` (add more files if you need them, and crop out anything private), showing a usage limit being reached and of get_my_plan after a test-mode upgrade in **Claude** and **ChatGPT**
- [ ] Stripe runs in test mode only, and the webhook verifies signatures
- [ ] Billing tests pass: a non-admin upgrade is refused, a session for one company can't change another's plan, duplicate and out-of-order events are handled, concurrent calls can't pass the limit, and a cancellation stops queued work
- [ ] An upgrade from the chat goes through a URL-mode elicitation to Stripe Checkout (or the link fallback), and a costly action asks for confirmation first
- [ ] DISTRIBUTION.md has the directory checklist and submission materials (you don't have to actually submit)

## Reflection

- What I learned:
- What was hard, and how I got past it:
- What I will learn next on my own:
