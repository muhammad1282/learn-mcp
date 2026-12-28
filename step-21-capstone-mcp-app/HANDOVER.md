# Rehearsal operator handover

Use [staging](https://learn-mcp-step-21-staging.umar050710.workers.dev/mcp) for training. Connect from the client's MCP settings and sign in with the assigned demo account. A browser visit alone should report missing authorization. Never put passwords in a chat or recording.

Read the [worked examples](verification/operator-check.md) before scoring a reply. A booking promise can pass both phrase rules even when no appointment exists.

## First review

1. Ask the service operator to provision a company and assign an administrator and a staff user using the [deployment checklist](DEPLOY.md). Keep the runtime database role restricted. Confirm company and role before entering information. If another company appears, stop and report the time and environment privately.
2. Open My team and select Lina in the fictional workspace. For a new company, use the builder and agree on a name and instructions with its manager. Do not import real customer transcripts for training.
3. Ask the assistant to check the exact reply “Confirmed.” Expect two flags. Compare with “Which time zone?” which should have none. If the host cannot render the widget, ask for a plain text employee list and an exact answer check. Do not send a booking.
4. Have the manager review the proposed lesson before saving. Retest both examples and a fresh example. A clean phrase check cannot establish calendar availability. Escalate factual disagreements to the scheduler.
5. Before production, record the manager's independent tests and verdicts in [the comparison sheet](verification/oracle.md). Record the agreed owner, retention period and escalation contact privately. Revoke departed staff sessions and verify access is denied.

## Evidence for the operator

| Level | Evidence | Boundary |
| --- | --- | --- |
| Source | Run npm run check in this folder with the supported Node version. Architecture checks, build and type checking passed on December 28. | Review [data ownership](ARCHITECTURE.md) before changing tenant scope. |
| Automated | The same command passed 12 Node and four Worker tests. [Protocol results](eval/protocol.md) cover 25 direct calls. | Direct calls bypass model selection. |
| Browser | [Browser and release evidence](VERIFICATION.md) covers staging interactions and production resource checks. [Live checks](../LIVE-CHECKS.md) cover production isolation. | Test host rendering and native chat rendering are separate observations. |
| Business | Run node verification/compare-policy.mjs to compare the recorded response counts with an independent reading of the fictional policy. | This checks a saved report. Real client acceptance remains open. |

For the five reply cases, count one issue if the words “time zone” are absent and another if “confirmed” appears, ignoring capitalization. Cases 21–25 gave 2, 0, 1, 1 and 0. Uppercase TIME ZONE satisfied the rule. Review the [host results](eval/prompts.csv) separately.

## Pilot economics and recovery

At the proposed $49 monthly fee, 20 minutes of support at $15/hour leaves $44 before hosting, fees and other work. At 25 cases that is $1.76 per case before those costs. Record a baseline and end reading for Worker requests and CPU, D1 reads and writes, Durable Objects, Hyperdrive and Neon compute and storage. Keep unrelated account activity separate. Deduct actual incremental costs and operator time before quoting a renewal. No monthly bill has been measured.

For a failed release, pause promotion, identify the previous healthy Worker version and confirm schema compatibility before restoring it. Repeat login, both company checks and the two sample replies. If the schema is incompatible, keep writes paused and have the database owner validate an isolated restore before recovery. Record the version and observed results. No hosted rollback is claimed.
