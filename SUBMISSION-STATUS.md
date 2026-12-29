# Part I review · 28 December 2026

**Hold submission.** The grading-review branch contains 42 distinct primary PNG files across Steps 01–21. The [inventory](EVIDENCE-INVENTORY.md) checks file headers, dimensions and duplicate content. Review each image against its step checklist before tagging. No completion tags were created during this review.

The December 28 [Rehearsal operator check](step-21-capstone-mcp-app/verification/operator-check.md) matched ten expected phrase counts. The [pilot estimates](step-21-capstone-mcp-app/CLIENT.md#price-for-one-pilot-company) are conditional on free capacity. The [Step 18 lab](step-18-deploy-and-test/RELEASE.md#hosted-search-rollback-lab) demonstrated a hosted component rollback. The [isolated free staging Worker](step-18-deploy-and-test/RELEASE.md#live-free-staging) also passed a full version rollback and restore.

## Submission decision

1. Complete [readiness](step-00-readiness-check/NOTES.md), enter actual hours and write the three personal reflections for each step. Review the technical drafts in 02–20.
2. [Prepare six defence recordings](DEFENCE-PREP.md) and add the links to the corresponding notes.
3. Resolve the remaining checks below. Confirm the final revision, then follow [the grading rules](SUBMITTING.md) with permission before tagging or submitting.

See the [live connector recheck](LIVE-CHECKS.md) for the two-company test, pagination and order detail checks.

## December 28 recheck

All 22 public endpoint checks, 51 Stockroom client validation cases and 16 Rehearsal tests passed. Rehearsal also passed architecture, build and type checks. All 42 primary screenshots decoded with Pillow and had distinct SHA-256 hashes. These tests do not establish screenshot relevance or replace host evaluations. Claude Desktop displayed the team reply form in case 13. All 25 Desktop chats have first-request observations. A limited scan of tracked files found no matches for selected private key headers, token prefixes or credential-bearing Postgres URLs. It does not cover history or text in images.

## Additional local evidence

[Steps 10 through 20](LOCAL-VERIFICATION.md) passed their integration runs. Steps 17 and 18 now have independent sales checks and redacted tool traces. Steps 19 and 20 each returned the expected screen for all 20 direct widget calls. Host routing and hosted release checks remain separate.

[Connected checks](CONNECTED-CHECKS.md) cover OAuth discovery on all 17 Stockroom production endpoints and 84 authenticated read-only calls across Steps 17-19. All 42 expected screen names matched. Step 18 staging now serves health and challenges anonymous MCP requests.

## Repeatable checks

| Command from the fork root | Observed result |
| --- | --- |
| `node stockroom.mjs verify` | Steps 02–20 passed local checks, tests and builds including 88 Worker tests. Search changed during this run. Steps 08–12 separately passed the updated local regression tests and Steps 08–11 passed a separate TypeScript recheck. |
| `node --test scripts/stockroom-clients.test.mjs` | All 51 cases across Steps 04–20 passed after the change. Valid Claude and ChatGPT requests reached login. Unlisted clients and incorrect callbacks were denied. |
| `node scripts/check-hosted.mjs` | All 22 endpoints passed the December 28 recheck. Checks include greeting, time, invalid time zone, closed note output schemas, prompt discovery, anonymous denial and login redirects as applicable. This does not exercise private sessions. |
| `npm run check --prefix step-21-capstone-mcp-app` | Rehearsal passed architecture, build, typecheck, 12 Node tests and 4 Worker tests. |

Step 01 also passed typecheck, four Worker tests and build. Offline evaluations checked 30, 30, 50 and 50 fixtures in Steps 17–20 respectively. These are fixture counts, not client accuracy scores. The bootcamp checker flagged missing evidence and personal entries. It found no secret matches in the graded step files. A targeted scan of the review history found no matches for common token, private key and database password patterns or private login filenames. Check final changes and images separately before tagging.

Each standalone authenticated exercise pins client metadata. When ChatGPT rotates keys, compare the [published key set](https://chatgpt.com/oauth/jwks.json) with each `src/clients.ts` and the capstone's `src/chatgpt-keys.ts`. Refresh the public keys, rerun tests and verify a fresh sign-in.

## Start with a real client

1. Compare the greeting for Muhammad and the Karachi time lookup in [Claude](step-01-hello-world/claude.png) and [ChatGPT](step-01-hello-world/chatgpt.png). Keep credentials and private chat content out of the images.
2. Follow the [exercise table](STOCKROOM-GUIDE.md) for Steps 02–20. Each step has its own checklist. Use fictional data. The early notes servers share public data, so delete only the test records you created.
3. For every step record real hours, actual outcomes, a failure and its fix, and three personal reflections in NOTES.md. Review [Step 00](step-00-readiness-check/NOTES.md) yourself. Do not fill in practice scores unless actually taken.

## Checks still requiring evidence

| Steps | Verified | Remaining work |
| --- | --- | --- |
| 01–10 | Both client images and public endpoint checks | Review individual client limitations, especially the Step 10 skill demonstration. |
| 11–16 | Hosted clients, report approval and event polling | Local checks cover job permission changes, cancellation, alert isolation and write confirmation. Verify these in hosted clients and document native extension support. |
| [17](step-17-testing-and-observability/NOTES.md) | Routing predictions and a client-side lookup trace | [All 13 hosted search rechecks passed](LIVE-CHECKS.md#hosted-search-replay). Local tool trace recorded. Complete individual host evaluations and hosted tracing. [Historical CI](https://github.com/muhammad1282/learn-mcp/actions/runs/51630334342/job/159587771835) predates code changes. |
| [18](step-18-deploy-and-test/MANUAL-TEST.md) | Three Claude reads and partial ChatGPT checks | Complete the cross-client worksheet and document staging promotion and rollback. |
| [19](step-19-generative-ui-dashboard/NOTES.md) | Dashboard and order form in both clients | Finish the widget evaluation worksheet. |
| [20](step-20-billing-and-distribution/NOTES.md) | Starter usage rose from 7 to 8 after a product lookup. Local quota and simulated billing tests passed. | Hosted checkout is disabled. Capture quota refusal and a Stripe test-mode upgrade in both clients. |
| [21](step-21-capstone-mcp-app/NOTES.md) | [Production release](https://github.com/muhammad1282/learn-mcp/actions/runs/51652809131/job/159670048846), staging client images and production widget checks | [Production isolation passed](LIVE-CHECKS.md). Finish the capstone evidence below. |

The public check covers Steps 01–20 and both Rehearsal environments. For authenticated servers it verifies anonymous refusal and login redirects for both clients. It cannot establish a successful private session or isolation between companies.

## Release verification

The local suites for 05–20 compare the monthly results with [independent sample calculations](step-05-relational-databases/NOTES.md). For 18–20 the release workflow now runs [two-company checks](step-18-deploy-and-test/scripts/verify-isolation.mjs) on staging before promotion. Local OAuth sessions passed both directions of the test and the negative controls. The live Step 18 isolation gate passed manually. GitHub rejected workflow dispatch with HTTP 422 despite enabled Actions settings. CI promotion remains unverified.

## Final evidence

- Record a defence in your own voice for 04, 08, 10, 15, 18 and 21. Explain a real change and trace the request in your code. The first five allow up to five minutes each and the capstone allows up to ten.
- For Rehearsal complete [client discovery and five acceptance tests](step-21-capstone-mcp-app/CLIENT.md), [Claude routing checks](step-21-capstone-mcp-app/eval/prompts.csv) (Desktop matched 14 of 25 first requests. Claude web ran all 25 cases in fresh chats with the prefix "Use Rehearsal." The first Rehearsal tool matched the expected tool in 12 cases. All 25 cases reached the intended view or result. Case 3 needed an explicit request for Review files. Case 10 required confirmation and case 13 needed clarification to display the My team reply form. Cases 21, 23 and 25 required a follow-up to use list_employees. Cases 21 through 25 returned the expected issue counts of 2, 0, 1, 1 and 0. ChatGPT ran all 25 with two retries.), client review of the [four verification levels and operator handover](step-21-capstone-mcp-app/HANDOVER.md), cost measurements, personal reading response and confirmation that the existing staging walkthrough meets the client demo requirements.
- Check every URL, screenshot, video permission and secret scan before tagging an evidence commit. Keep published tags fixed. Use the [submission instructions](SUBMITTING.md) once the evidence is ready.

## Google Form preparation

Keep the [form](https://docs.google.com/forms/d/e/1FAIpQLSeoVfaXBmWp65CA1nau3H-x7MCaXEgme2lLBm_ltddOP1fgSg/viewform) unsubmitted until the evidence is complete and the student approves.

| Field | Draft |
| --- | --- |
| Bootcamp | Build and Sell MCP Apps (learn-mcp) |
| Fork | https://github.com/muhammad1282/learn-mcp |
| Last pushed tag | Leave blank until a completed step has an actual public tag. Copy the exact tag from GitHub. |
| Live URL | For Step 21 only, https://learn-mcp-step-21.umar050710.workers.dev/mcp |
| Defence | Use the student's recorded defence for the selected milestone. The customer demo is a separate recording. |
| Confirmation | Leave unchecked until the tagged work is complete and verified. |

The [local rollback rehearsal](step-18-deploy-and-test/RELEASE.md#local-search-rollback-rehearsal) passed. The [local billing exercise](step-20-billing-and-distribution/scripts/billing-demo.mjs) blocked calls at 100 and restored access after a simulated signed event raised the limit to 2,500. No hosted Stripe checkout was performed.
