# Rehearsal verification · 23 December 2026

Staging Worker version `ecc665c9-7191-4c8c-8609-1ffa30224cb7` at [the staging endpoint](https://learn-mcp-step-21-staging.umar050710.workers.dev/mcp). This is a progress record. Repeat at the final reviewed commit with client-approved cases, the production version and links to the CI run and recordings.

| Level | Evidence | Status |
| --- | --- | --- |
| Source | [Architecture](ARCHITECTURE.md), [source controls](scripts/check-architecture.mjs), typecheck and build. The scanner also rejects a synthetic driver import and identity field. | Local checks passed. Learner review outstanding. |
| Automated | [OAuth integration](test/access.test.mjs), [row isolation](test/tenant.test.mjs), [Worker tests](test/boot.worker.test.ts), [release checks](test/smoke.test.mjs). The separate loopback prototype ran 25 tests. | Seven original hosted-code tests plus the new smoke-test case passed locally. See live probes below. |
| Browser | Use the two fictional companies in separate sessions. Open file review, builder and team from natural prompts. Capture displayed figures, consent behavior, browser errors and the role-specific controls. | Actual host screenshots and the browser driver choice remain outstanding. |
| Domain | [Client acceptance record](CLIENT.md) and [comparison sheet](verification/oracle.md). | Requires client-authored tests, independent expected answers and measured results. |

## What actually ran on staging

A direct HTTP client checked health, the anonymous 401 challenge, protected resource metadata and the authorization server. Three fictional users signed in and exchanged authorization codes with PKCE. Tool discovery returned seven tools. The import, builder and team calls returned the expected screen identifiers. These checks do not establish that the widget rendered.

A North manager created one fictional employee and approved one lesson. North staff could see the employee and could neither create an employee nor approve a lesson. A South manager could not list that employee, prepare its task or teach it using a copied ID. The reply “Confirmed.” produced two phrase violations. “Which time zone?” produced zero.

## Failures and changes

The GitHub token failed its Workers probe. This staging release used a separate interactive Cloudflare CLI login. The first health check failed after upload. An early discovery request returned 404. Subsequent health and discovery probes succeeded three consecutive times. The [smoke script](scripts/smoke.mjs) now retries a bounded set of transient responses and still rejects an open MCP endpoint or a mismatched resource.

The hosted authorization request returned a JSON redirect where the original test client expected a Location header. The test client now checks the destination origin and accepts either response. An actual browser sign-in still needs testing.

## Limits

The [25 cases](test/cases.json) specify their tools in advance and exercise the protocol. Host selection accuracy is unknown. Keep observations for each host in [prompts.csv](eval/prompts.csv). Production, model behavior, operator costs, backup recovery, browser rendering and client sign-off remain unverified.
