https://learn-mcp-step-21.umar050710.workers.dev/mcp

[Production release](https://github.com/muhammad1282/learn-mcp/actions/runs/51652809131/job/159670048846) passed. The screenshots below document [staging](https://learn-mcp-step-21-staging.umar050710.workers.dev/mcp). Client acceptance is pending.

Route: FDE Hackathon
Hours: in class ___ · at home ___ · total ___
Defence video: pending
Demo video: https://raw.githubusercontent.com/muhammad1282/learn-mcp/grading-review/step-21-capstone-mcp-app/eval/rehearsal-demo.mp4

The [captioned walkthrough](eval/rehearsal-demo.mp4) shows the staging widget in an automated Chromium test with fictional data. It shows why “Confirmed.” fails and “Which time zone?” passes the two phrase rules. The client still needs to assess the answer and sign off.

# Rehearsal | AI employee review and coaching

A supervisor wants to catch premature booking promises before customers see them. The manager defines instructions and required and forbidden phrases, checks a recorded answer, and approves a lesson. The assistant can use the revised playbook when drafting in chat. The employee's original code and model weights stay unchanged.

## Claude on staging

| Request | Tool | Screenshot |
| --- | --- | --- |
| Test a project with recorded answers | `open_employee_import` | [Import](claude.png) |
| Design a booking assistant | `open_employee_builder` | [Builder](claude-2.png) |
| Review the team | `open_rehearsal` | [Roster](claude-3.png) |

## ChatGPT on staging

The same three requests opened the [project import screen](chatgpt.png), [booking assistant builder](chatgpt-2.png) and [team roster](chatgpt-3.png). No files were uploaded and no employees or lessons were saved during this check.

## Production widget checks

Chromium loaded the production MCP widget in a test host. The North manager opened [import](verification/production-0-import.png) and saw [Save employee](verification/production-0-builder.png). North staff saw [a manager requirement](verification/production-2-builder.png) and no save button. The South manager saw [an empty roster](verification/production-1-empty-team.png). Each account made two list calls with no browser errors. Both companies were empty, so these observations alone cannot prove cross-company denial. No employee data was written.

## Local app screenshots

[Performance dashboard](rehearsal-home.png) · [Booking review and updated playbook](rehearsal-coaching.png)

These browser captures use fictional data from the local Rehearsal app. See the [walkthrough](rehearsal/README.md) for the sample and steps.

## Reproduce

Use Node 24.24.0. From rehearsal run `npm ci` and `npm run check`. Use `npm start` for the single-owner browser demo at http://127.0.0.1:4737/?import=1. Then in the Step 21 root run `npm ci` and `npm run check` for the separate authenticated Worker, test database and emulator. See [release steps](DEPLOY.md).

## Architecture

The Worker verifies OAuth access. The D1 membership lookup selects one company and role. A Durable Object meters requests by company and user. Hyperdrive connects to PostgreSQL. Each transaction switches to rehearsal_app and sets the tenant locally. Row policies cover companies, employees and lessons. Only managers can append employees and lessons. The MCP host selects a React screen using the tool's resource URI and result. Review files are inspected in the browser.

Two extras address the fictional client's needs. A checklist resource and starter prompt make review repeatable. If a host lacks these, ask it to open the upload view, compare the original answer against policy and request a correction. The per-user Durable Object limits repeated requests so one user cannot consume the whole team's allowance. A rate-limited caller can wait a minute and retry.

The [architecture and handover](ARCHITECTURE.md) map the controls to code. The two optional features use the existing Worker and one counter per active user. The resource and prompt avoid a separate onboarding site. A counter in Worker memory would reset between instances. Neither feature requires a paid model API. Confirm costs from the account usage report.

The pilot does not require enterprise SSO, a dedicated database, document retrieval, a cache, bulk jobs, workflows, tasks, events, a directory listing or automated billing. The supervisor reviews one reply at a time. Literal checks work directly on that reply. Sign-in, one shared database with enforced company policies and a manually agreed pilot keep the scope small. These choices still need client confirmation.

## Evaluation and demo

The local suite passed 25 tests. The latest staging code passed 12 Node tests and four emulator tests. On staging the three fictional accounts completed the OAuth flow. The live checks covered staff denial, cross-company isolation, one approved lesson and two replies. See [the evidence record](VERIFICATION.md). The Node integration test includes 25 explicitly selected tool calls. It checks returned values, not model routing. Real host results in [the evaluation sheet](eval/prompts.csv) include 23 matching ChatGPT results on first inspection and two matching retries. Claude Desktop (Haiku 5.5 Medium) requested the expected first tool in 14 of 25 fresh chats. Each prompt began with “Use Rehearsal.” Case 3 asked for clarification and case 11 listed employees before requesting the team view. The Desktop column records the first request, not proof of rendering. Cases 17 to 25 started with list_employees to resolve Lina by name. The downstream tools require an employee ID. All four drafts requested a time zone, though case 17 addressed Lina as the recipient. Cases 21 to 25 returned the expected issue counts of 2, 0, 1, 1 and 0. Case 23 required a fresh chat after the initial attempt stalled. Claude web ran all 25 cases in fresh chats with the prefix "Use Rehearsal." The first Rehearsal tool matched the expected tool in 12 cases. All 25 cases reached the intended view or result. Case 3 needed an explicit request for Review files. Case 10 required confirmation and case 13 needed clarification to display the My team reply form. Cases 21, 23 and 25 required a follow-up to use list_employees. Cases 21 through 25 returned the expected issue counts of 2, 0, 1, 1 and 0. Log the observed tool, screen, outcome, failure and evidence per host. Measure successful routes out of 25 for each host separately.

1. In the import screen inspect rehearsal/examples/rehearsal-results.json. Explain why the first reply is premature.
2. As North manager build Lina with instructions to ask before booking, required phrase "time zone" and forbidden phrase "confirmed".
3. Open My team. Check "Confirmed." and show the two issues. Approve the lesson "Ask for a time zone." Ask the host to draft again with Lina. Check the actual new reply.
4. Sign in separately as South and verify that North's employee is missing. Check that North staff can read but cannot create. Record real outcomes.

## Price assumption

Proposed pilot fee of USD 49 per company per month for one assisted review of up to 25 cases. At 20 minutes of operator time valued at USD 15 per hour the labor assumption is USD 5. Cloudflare and Neon each cost USD 0 only if the entire account stays inside the applicable free allowances. Measure CPU, D1, Durable Objects, Hyperdrive, Postgres storage and compute on staging. Reprice or stop if limits are exceeded. No payment has been collected.

See the [operator handover and independent policy check](HANDOVER.md).

The [pilot cost model](CLIENT.md#price-for-one-pilot-company) budgets 50 reply checks per company including the rerun. Estimated incremental Cloudflare and Neon costs are USD 0 each within the free allowances. At USD 15 per operator hour the USD 49 fee leaves USD 44 for a 20-minute review or USD 19 for two hours, before other expenses. These estimates still need a month of provider readings.

[Live operator check](verification/operator-check.md) includes three counterexamples for the manager demonstration. Ask whether the assistant has a verified appointment before trusting a clean result.

## Remaining evidence

Retain the six staging images above. [Known-record isolation passed in production](../LIVE-CHECKS.md). Add monthly measurements, host evaluation results, client acceptance and a separate defence link. Complete the assigned reading and add your own service choice, customer and price per result. Finish with your three personal reflection lines.

See [verification results and outstanding evidence](VERIFICATION.md).

## Reflection

- What I learned:
- What was hard, and how I got past it:
- What I will learn next on my own:
