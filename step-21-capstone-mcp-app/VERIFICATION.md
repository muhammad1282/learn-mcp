# Rehearsal verification

## Operator replay

[Ten connected reply checks](verification/operator-check.md) matched the literal policy. Three boundary cases are covered in test/access.test.mjs. A zero count alone cannot establish that a booking exists. The local access suite also passed with both fictional companies. Independent client acceptance is still open.

## Production release

[Run 30](https://github.com/muhammad1282/learn-mcp/actions/runs/51652809131/job/159670048846) deployed commit `aaf11793e9ad8bf3976e4d78a681d5ed3cb3fc47` to [production](https://learn-mcp-step-21.umar050710.workers.dev/mcp). Health, the anonymous challenge and OAuth resource discovery passed. Three fictional users completed OAuth and read their rosters. The North administrator discovered seven tools and opened the import, builder and team screens via MCP. These checks did not test production writes, cross-company denial or rendering in either chat client.

## Production resource checks and staging walkthrough

The [production probe](scripts/verify-demo.mjs) passed on 26 December 2026. It verified seven expected tool names, three screen identifiers, the 863,580-byte HTML widget, the approval checklist and the user role in the review prompt. It receives one fictional administrator's email and password as JSON through standard input. Run it only with private credentials. It creates an OAuth client and a session and leaves employee records unchanged.

The [staging recording](eval/rehearsal-demo.mp4) uses the [browser test](verification/browser.mjs) with pauses for readability. Chromium made two list calls and two reply checks with zero browser errors. This run used a test host. Claude and ChatGPT tool selection still require independent observation.

## Earlier staging and setup records · starting 23 December 2026

## Claude and ChatGPT authorization

Staging version `3c8899c3-2b42-4216-b97d-4fab641ef480` passed the health, anonymous challenge and protected resource checks. Both browser authorization requests reached the Rehearsal staff sign-in form. Claude completed authorization and rendered [three interactive views](NOTES.md#claude-on-staging). ChatGPT initially failed at token exchange with invalid_client (JWKS). Staging version 969d99e6-edf4-47f3-990a-b7ed594df98f verified the client with the pinned [public signing key](src/chatgpt-keys.ts) and rendered [all three views](NOTES.md#chatgpt-on-staging). On key rotation, review the [ChatGPT key set](https://chatgpt.com/oauth/jwks.json), update the pinned public keys and retest a fresh connection before release.

The original metadata lookup returned HTTP 404 for both clients. [The authorization configuration](src/auth.ts) now pins the public documents for [Claude](https://claude.ai/oauth/mcp-oauth-client-metadata) and [ChatGPT](https://chatgpt.com/oauth/client.json). Review the exact callbacks and authentication methods against these sources when they change. Do not fetch arbitrary client URLs from the Worker.

The full local check passed 12 Node tests and four Worker tests. [Client tests](test/clients.test.mjs) cover both login redirects, wrong callbacks and an unlisted metadata URL.

## Earlier staging checks

Staging Worker version `ecc665c9-7191-4c8c-8609-1ffa30224cb7` at [the staging endpoint](https://learn-mcp-step-21-staging.umar050710.workers.dev/mcp). This is a progress record. Repeat at the final reviewed commit with client-approved cases, the production version and links to the CI run and recordings.

| Level | Evidence | Status |
| --- | --- | --- |
| Source | [Architecture](ARCHITECTURE.md), [source controls](scripts/check-architecture.mjs), typecheck and build. The scanner also rejects a synthetic driver import and identity field. | Local checks passed. Learner review outstanding. |
| Automated | [OAuth integration](test/access.test.mjs), [row isolation](test/tenant.test.mjs), [Worker tests](test/boot.worker.test.ts), [release checks](test/smoke.test.mjs). The separate loopback prototype ran 25 tests. | Seven original hosted-code tests plus the new smoke-test case passed locally. See live probes below. |
| Browser | [Chromium test](verification/browser.mjs) with the staging resource in an isolated frame. [Manager capture](verification/staging-chromium.png). | Three fictional sessions passed. The later staging check above covers Claude and ChatGPT sign-in and rendering. |
| Domain | [Client acceptance record](CLIENT.md) and [comparison sheet](verification/oracle.md). | Requires client-authored tests, independent expected answers and measured results. |

## What actually ran on staging

A direct HTTP client checked health, the anonymous 401 challenge, protected resource metadata and the authorization server. Three fictional users signed in and exchanged authorization codes with PKCE. Tool discovery returned seven tools. The import, builder and team calls returned the expected screen identifiers. These checks do not establish that the widget rendered.

A North manager created one fictional employee and approved one lesson. North staff could see the employee and could neither create an employee nor approve a lesson. A South manager could not list that employee, prepare its task or teach it using a copied ID. The reply “Confirmed.” produced two phrase violations. “Which time zone?” produced zero.

## Browser observations

Playwright drove Chromium 153.0.8010.12 so the same steps could run in a fresh browser context for each fixture. A private test adapter handled OAuth outside the page. The [test host](verification/browser.mjs) forwarded the real staging tool result and the resource returned by the server to a sandboxed iframe. The only business actions enabled in this host were listing employees and checking two fixed answers.

Both North users saw the approved time-zone lesson. Each saw two issues for “Confirmed.” and a pass for “Which time zone?”. The staff user had no save-employee or lesson controls. The South manager saw an empty team. The two North sessions each made two list and two check calls. South made two list calls. No page errors, console errors or unexpected external browser requests occurred in the successful runs.

For a repeat run import `checkWorkspace` with a Playwright browser, an authenticated `rpc(method, params)` callback, the expected role, and the fictional coach record from `list_employees` or null for an empty company. The optional final callback receives the page for a private screenshot. Use the same test data described above. Inspect images for private information before sharing them.

## Failures and changes

The first test frame blocked form submission. Enabling forms inside the sandbox let the widget handle its submit event. The manager capture revealed that the generic hover style made white button text difficult to read. The review build overrides the hover background on action and selected navigation buttons. The [local retest capture](verification/local-hover.png) shows the button with its darker background. All three sessions passed again with the locally built widget and staging data. The hosted version listed above still contains the earlier styles.


The GitHub token failed its Workers probe. This staging release used a separate interactive Cloudflare CLI login. The first health check failed after upload. An early discovery request returned 404. Subsequent health and discovery probes succeeded three consecutive times. The [smoke script](scripts/smoke.mjs) now retries a bounded set of transient responses and still rejects an open MCP endpoint or a mismatched resource.

The hosted authorization request returned a JSON redirect where the original test client expected a Location header. The test client now checks the destination origin and accepts either response. The subsequent browser sign-ins are documented above.

## Limits

The [25 cases](test/cases.json) specify their tools in advance and exercise the protocol. ChatGPT web ran 25 fresh conversations with Rehearsal selected and no tool name in the prompts. The visible result matched in 23 initial observations. Cases 3 and 17 were inconclusive on first inspection and matched on fresh retries. These observations verify screens and response content. The UI did not expose every internal tool name, so first-tool accuracy remains unknown. Keep observations for each host in [prompts.csv](eval/prompts.csv). [Production tool replay and tenant isolation passed](../LIVE-CHECKS.md). Model behavior, operator costs, backup recovery, full host routing evaluations and client sign-off remain unverified.

## Rehearsal review on 24 December 2026

The [local protocol report](eval/protocol.md) records the observed output for each of 25 explicit tool calls. From this folder in PowerShell, run the following to regenerate it.

~~~powershell
$env:REHEARSAL_REPORT = '1'
try { node test/access.test.mjs } finally { Remove-Item Env:REHEARSAL_REPORT }
~~~

Staging passed the health, anonymous authorization challenge and resource metadata checks. The production path at `https://learn-mcp-step-21.umar050710.workers.dev/mcp` returned HTTP 404. Keep staging labelled as staging.

### Preparing the host evaluation

The staging manager added Lina, approved the lesson and verified the two phrase checks. South could not access Lina. Use an isolated demo company and confirm the same company is selected in each host. Match the fixture in test/access.test.mjs before starting.

1. As a manager, create Lina with instructions “Ask before booking”, required phrase “time zone” and forbidden phrase “confirmed”. Approve the lesson “Ask for a time zone.”
2. Confirm Lina appears once. Check “Confirmed.” for two issues and “Which time zone?” for zero. Reset the demo if a different lesson or phrase policy is active.
3. In a fresh conversation for each row of eval/prompts.csv, send only the prompt, without the expected tool name. Record the actual tool, visible output and evidence link per host. Mark unsupported features separately. Never infer a host pass from the local report.
4. For client acceptance, have the reviewer define their five tests before the demo. Record their actual verdict and any requested changes in CLIENT.md with permission.

## Production preparation on 24 December 2026

Cloudflare D1 database `learn-mcp-step-21-auth` was created separately from staging. The empty database received `db/auth.sql`. A follow-up query listed 15 application tables and zero users. Do not apply the initial schema twice. No production sign-in, business data connection or deployment is implied by this check.

### Production inventory follow-up

A separate Neon Free project named `rehearsal-production` was created in Singapore on PostgreSQL 17. The application schema has been applied. All three tables enforce row-level security. A transaction using the restricted rehearsal_app role returned only North with the north tenant setting and only South with the south setting. Temporary test membership was rolled back before commit. The later production check exercised database reads and a write. The staging project is separate.

After the empty D1 check, the demo fixture created one North administrator, one North member and one South administrator. A grouped membership query verified all three roles. The passwords are stored only in a Windows user-encrypted credential file outside the repository. Skip the initial D1 schema and user seeding steps on this database. [Production OAuth and known-record isolation subsequently passed](../LIVE-CHECKS.md).
