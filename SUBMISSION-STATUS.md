# Part I review · 24 December 2026

The code passed local checks in Steps 01–21. Five Workers answered live tests. Step 01 has both client screenshots. Steps 02–03 have ChatGPT captures and need Claude evidence. Steps 04–20 need both clients. Step 21 has three staging screenshots each in Claude and ChatGPT. The [grading rules](SUBMITTING.md) apply to the evidence in each published step tag. This snapshot is for review.

## Submission decision

[Prepare the six milestone recordings](DEFENCE-PREP.md) with the tool and source links for each step.

**Hold submission.** The review branch contains the current work. The fork's main branch is older and no step completion tags were published at this check. The [hackathon](docs/fde-hackathon.md) excludes exam practice in Steps 22–24. Step 00 is a personal readiness check. It remains incomplete.

The first step has a working server and both client images. Before tagging, review the explanation, enter actual hours and write the three reflections. Steps 02–20 each need client evidence and personal notes. Steps 05–20 also need working hosted endpoints. Step 21 has [six client images](step-21-capstone-mcp-app/NOTES.md#claude-on-staging) from staging. The remaining milestone evidence is listed below.

## Repeatable checks

| Command from the fork root | Observed result |
| --- | --- |
| `node stockroom.mjs verify` | Steps 02–20 passed local checks, tests and builds including 79 Worker tests. The OAuth changes were made during this run. Step 04 was rebuilt and retested separately. |
| `node --test scripts/stockroom-clients.test.mjs` | All 51 cases across Steps 04–20 passed after the change. Valid Claude and ChatGPT requests reached login. Unlisted clients and incorrect callbacks were denied. |
| `node scripts/check-hosted.mjs` | All five URLs passed. Checks include greeting, time, invalid time zone, closed note output schemas, prompt discovery, anonymous denial and login redirects as applicable. This does not exercise private sessions. |
| `npm run check --prefix step-21-capstone-mcp-app` | Rehearsal passed architecture, build, typecheck, 12 Node tests and 4 Worker tests. |

Step 01 also passed typecheck, four Worker tests and build. Offline evaluations checked 30, 30, 50 and 50 fixtures in Steps 17–20 respectively. These are fixture counts, not client accuracy scores. The bootcamp checker flagged missing evidence and personal entries. It found no secret matches in the graded step files. Review the history separately before publishing final tags.

Each standalone authenticated exercise pins client metadata. When ChatGPT rotates keys, compare the [published key set](https://chatgpt.com/oauth/jwks.json) with each `src/clients.ts` and the capstone's `src/chatgpt-keys.ts`. Refresh the public keys, rerun tests and verify a fresh sign-in.

## Start with a real client

1. Compare the greeting for Muhammad and the Karachi time lookup in [Claude](step-01-hello-world/claude.png) and [ChatGPT](step-01-hello-world/chatgpt.png). Keep credentials and private chat content out of the images.
2. Follow the [exercise table](STOCKROOM-GUIDE.md) for Steps 02–20. Each step has its own checklist. Use fictional data. The early notes servers share public data, so delete only the test records you created.
3. For every step record real hours, actual outcomes, a failure and its fix, and three personal reflections in NOTES.md. Review [Step 00](step-00-readiness-check/NOTES.md) yourself. Do not fill in practice scores unless actually taken.

## What passed and what to test next

| Steps | Evidence so far | Next check |
| --- | --- | --- |
| [01](step-01-hello-world/NOTES.md) | Four Worker tests and live discovery, greeting and local time | Record actual hours and personal reflections |
| [02](step-02-tool-design/NOTES.md) and [03](step-03-resources-and-prompts/NOTES.md) | Live note creation, listing, reading and deletion. Resource and prompt checks on 03 | Capture Claude. Review [Step 02 in ChatGPT](step-02-tool-design/chatgpt.png) and [Step 03 fallback and Inspector results](step-03-resources-and-prompts/NOTES.md) |
| [04](step-04-auth/NOTES.md) | Hosted OAuth, consent, denied company selection, staff restrictions and private notes | Exercise browser login in both hosts and demonstrate isolation |
| 05–07 | Local relational migrations, transactions and isolation tests | Use isolated Neon data, verify restricted runtime roles, hosted authentication, Hyperdrive from 06 and cross-company denial |
| 08–10 | Local retrieval fixtures, widget and skills checks | Compare hosted embeddings, citations and abstentions. Capture the widget and skill in both clients |
| 11–15 | Local state and job tests | Verify persistence, retries, permission changes during a job, tasks and events on the actual services |
| 16–18 | Local security checks, architecture controls and offline cases | Collect host evaluations, traces, CI results and a verified staging rollback. Follow [release preparation](step-18-deploy-and-test/RELEASE.md) |
| 19–20 | Local dashboard and simulated billing | Run the dashboard cases in real clients. Complete a Stripe test checkout and check signed webhooks and company quotas |
| [21](step-21-capstone-mcp-app/VERIFICATION.md) | Staging sign-in for three users, seven tools discovered, forbidden actions denied, one synthetic lesson approved and Chromium checks passed | Verify model routing, client acceptance, recovery and final production deployment |

Steps 05–20 have no verified live URL here. For one environment per step, the current configuration calls for 16 D1 databases and 29 Hyperdrive configurations (one for 06 and two each for 07–20). Check [D1 capacity](https://developers.cloudflare.com/d1/platform/limits/) and [Hyperdrive capacity](https://developers.cloudflare.com/hyperdrive/platform/limits/) before provisioning. The Free limits of ten each cannot fit that layout. Keep the Rehearsal database separate. Local Cloudflare sign-in worked for staging. The GitHub release credential still needs independent verification before a manual release.

## GitHub checks

The [Rehearsal workflow](https://github.com/muhammad1282/learn-mcp/actions/runs/51591188323) passed on `3d45b92`. The staging deployment used the interactive CLI.

The [Stockroom checks for 501a527](https://github.com/muhammad1282/learn-mcp/actions/runs/51400450880) passed. This commit records the Claude greeting and tightens the response schemas for Steps 02–04.

The [Stockroom checks](https://github.com/muhammad1282/learn-mcp/actions/runs/51339837239) and [Rehearsal checks](https://github.com/muhammad1282/learn-mcp/actions/runs/51339837024) passed on commit `49c945b`. The manual release jobs were skipped.

## Release verification

The local suites for 05–20 compare the monthly results with [independent sample calculations](step-05-relational-databases/NOTES.md). For 18–20 the release workflow now runs [two-company checks](step-18-deploy-and-test/scripts/verify-isolation.mjs) on staging before promotion. Local OAuth sessions passed both directions of the test and the negative controls. The live gate still requires [staging fixtures](step-18-deploy-and-test/RELEASE.md) and a real release run.

## Final evidence

- Record a defence in your own voice for 04, 08, 10, 15, 18 and 21. Explain a real change and trace the request in your code. The first five allow up to five minutes each and the capstone allows up to ten.
- For Rehearsal complete [client discovery and five acceptance tests](step-21-capstone-mcp-app/CLIENT.md), [25 real routing cases](step-21-capstone-mcp-app/eval/prompts.csv), four verification levels, the handover, cost measurements, personal reading response and a separate three-minute client demo.
- Check every URL, screenshot, video permission and secret scan before tagging an evidence commit. Keep published tags fixed. Use the [submission instructions](SUBMITTING.md) once the evidence is ready.
