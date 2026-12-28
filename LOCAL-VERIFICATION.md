# Stockroom verification

Node 24.24.0 ran each step's `node test/run.mjs` from its own folder using disposable data. All eleven processes exited successfully. The separate public probe `node scripts/check-hosted.mjs` passed on 22 endpoints. Steps 01–03 exposed their expected tools. Steps 04–20 and both Rehearsal environments refused anonymous calls and returned the expected client login redirects. Redirects alone do not establish authenticated access.

| Step | What the local test established |
| --- | --- |
| [10](step-10-skills-over-mcp/test/skill-discovery.mjs) | After local OAuth, the extension listed company-playbook and monthly-sales-review. Both skill lookups and resource reads succeeded. Run `node test/skill-discovery.mjs` separately in this step. Native discovery in each host still needs a demonstration. |
| [11](step-11-durable-objects/test/run.mjs) | Another staff member saw an empty draft. The meter allowed 20 of 21 simultaneous requests. |
| [12](step-12-queues/test/run.mjs) | Removing membership stopped a partial import after 50 rows. Reducing the admin role blocked another queued import. |
| [13](step-13-cloudflare-workflows/test/run.mjs) | The standard approval published a report. A role downgrade after approval led to refusal. |
| [14](step-14-tasks/test/run.mjs) | The report required input and a cancelled task retained its cancelled state. |
| [15](step-15-events/test/run.mjs) | Two flushes produced one alert for the subscriber and zero for the other staff account. |
| [16](step-16-security-hardening/test/run.mjs) | Changed arguments, another actor, expiry and replay failed confirmation checks. An old session returned HTTP 403 after membership removal. |
| [17](step-17-testing-and-observability/verification/oracle.md) | Ten sales checks passed. A deliberate one-cent error was detected. |
| [18](step-18-deploy-and-test/verification/oracle.md) | The same comparisons passed independently. The [rollback exercise](step-18-deploy-and-test/RELEASE.md#local-search-rollback-rehearsal) preserved the draft and event list. Run `node scripts/local-rollback.mjs` in Step 18. Hosted promotion and rollback remain open. |
| [19](step-19-generative-ui-dashboard/evals/local-results.json) | Twenty screen identifiers matched. The [client worksheet](step-19-generative-ui-dashboard/MANUAL-TEST.md) links four reviewed screenshots. |
| [20](step-20-billing-and-distribution/evals/local-results.json) | Twenty screen identifiers matched. Running `node scripts/billing-demo.mjs` in Step 20 blocked usage at 100. A simulated signed checkout raised the limit to 2,500 and restored reads. No Stripe connection or charge occurred. |

## Repeat the independent comparisons

From the repository root with dependencies and local bundles available, run [the checker](scripts/domain-check.mjs) once per step.

```sh
node scripts/domain-check.mjs 17
node scripts/domain-check.mjs 18
node scripts/domain-check.mjs 19
node scripts/domain-check.mjs 20
```

Each run compares sales results to raw seeded rows. A full pagination comparison supplements the ten questions. The final cross-company lookup must fail with the missing-record message after a successful owner read. That expected refusal accounts for the final incomplete tool event in the local traces.

For Steps 19 and 20, the script calls the fixture's named tool directly for five dashboards, five charts, five order tables, three forms and two reports. It checks year, revenue and distinct order count on dashboards. These checks measure server output. The manual worksheets require separate observations of model choices and client rendering. Live sales can differ from the untouched seed.
