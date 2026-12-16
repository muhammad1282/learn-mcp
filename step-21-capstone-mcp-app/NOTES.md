Live MCP URL pending. This is a local technical draft.

# Rehearsal | AI employee review and coaching

A supervisor wants to catch premature booking promises before customers see them. The manager defines instructions and required and forbidden phrases, checks a recorded answer, and approves a lesson. The assistant can use the revised playbook when drafting in chat. The employee's original code and model weights stay unchanged.

## Reproduce

Use Node 24.24.0. From rehearsal run `npm ci` and `npm run check`. Use `npm start` for the single-owner browser demo at http://127.0.0.1:4737/?import=1. In rehearsal/cloud run `npm ci` and `npm run check` for the separate authenticated Worker, test database and emulator. See [release steps](DEPLOY.md).

## Architecture

The Worker verifies OAuth access. The D1 membership lookup selects one company and role. A Durable Object meters requests by company and user. Hyperdrive connects to PostgreSQL. Each transaction switches to rehearsal_app and sets the tenant locally. Row policies cover companies, employees and lessons. Only managers can append employees and lessons. The MCP host selects a React screen using the tool's resource URI and result. Review files are inspected in the browser.

Two extras address the fictional client's needs. A checklist resource and starter prompt make review repeatable. If a host lacks these, ask it to open the upload view, compare the original answer against policy and request a correction. The per-user Durable Object limits repeated requests so one user cannot consume the whole team's allowance. A rate-limited caller can wait a minute and retry.

## Evaluation and demo

The local suite passed 25 tests. The Worker suite passed three Node tests and four emulator tests. The Node integration test includes 25 explicitly selected tool calls. It checks returned values, not model routing. Real host results in [the evaluation sheet](eval/prompts.csv) remain unrun. Log the observed tool, screen, outcome, failure and evidence per host. Measure successful routes out of 25 for each host separately.

1. In the import screen inspect rehearsal/examples/rehearsal-results.json. Explain why the first reply is premature.
2. As North manager build Lina with instructions to ask before booking, required phrase "time zone" and forbidden phrase "confirmed".
3. Open My team. Check "Confirmed." and show the two issues. Approve the lesson "Ask for a time zone." Ask the host to draft again with Lina. Check the actual new reply.
4. Sign in separately as South and verify that North's employee is missing. Check that North staff can read but cannot create. Record real outcomes.

## Price assumption

Proposed pilot fee of USD 49 per company per month for one assisted review of up to 25 cases. At 20 minutes of operator time valued at USD 15 per hour the labor assumption is USD 5. Cloudflare and Neon each cost USD 0 only if the entire account stays inside the applicable free allowances. Measure CPU, D1, Durable Objects, Hyperdrive, Postgres storage and compute on staging. Reprice or stop if limits are exceeded. No payment has been collected.

## Remaining evidence

Add the real URL, screenshots, tenant checks, monthly measurements, host evaluation results, client acceptance, demo link and separate defence link. Complete the assigned reading and add your own service choice, customer and price per result. Finish with your three personal reflection lines.
