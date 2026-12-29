# Release checklist · Step 18

The [free staging Worker](#live-free-staging) is live. Earlier preflight entries below describe the state before deployment. Each step stands alone. The development demo uses synthetic accounts and in-memory databases. Only the Worker entrypoint belongs in a hosted environment.

## Prepare separate environments later

- [ ] Review this step's [README](README.md) and [client matrix](MANUAL-TEST.md). Record the commit, dependency lock, smoke results, migration version and change log.
- [ ] Run `npm ci` in the step folder when working standalone. Run `npm test`, `npm run typecheck`, `npm run test:worker` and `npm run build`. The root runner also works from the fork with shared dependencies.
- [ ] Use a distinct Cloudflare Worker, KV, D1, queue set, two Hyperdrive connections and dedicated Neon branches for each stage and step. Use the corresponding APP_ORIGIN, KV_ID, AUTH_DB_ID, SHARED_ID and ENTERPRISE_ID. CUSTOM_DOMAIN is optional for a verified production domain. Never recycle a client issuer or stage secret.
- [ ] Apply db/auth.sql then db/directory.sql to the matching fresh D1. Provision authorized users and organization memberships through a reviewed admin process. Configure and test a verified company identity provider and reviewed client metadata where needed. The demo accounts are created in the local runner only.
- [ ] Apply SQL as a migration owner on isolated database branches. Run `node scripts/migrate.mjs river` with only OWNER_DATABASE_URL set for the shared branch. Run `node scripts/migrate.mjs summit` with only OWNER_ENTERPRISE_URL set for the separate database. Cedar is seeded by the base migrations. Remove unneeded training fixtures before any non-demo use. Grant the actual application login permission to SET ROLE stockroom_connector and verify no owner or bypass rights. Disable query caching for context-dependent reads.
- [ ] Check pgvector availability, set INDEX_DATABASE_URL, WORKERS_AI_ACCOUNT and WORKERS_AI_API_TOKEN in a secure operator shell and run `node scripts/embed.mjs cedar` for the sample database. Repeat per company against its own connection. Review any cost first. Measure retrieval again using real vectors.
- [ ] Supply private AUTH_SECRET and CONFIRM_SECRET with independent high-entropy values through the appropriate environment's secret store. Use HTTPS. Confirm queue names ending in -import, -failed and -events, Durable Object migrations and the SalesReport workflow. Test first on staging.

## Roll out and recover

1. Keep the stockroom CI deploy switch disabled until all environments exist and are reviewed. Require approval for the production environment in GitHub. Configure environment-specific variables. Secrets must be provisioned on the Worker before deployment.
2. Build once for each target with its mode and deploy that prebuilt artifact. Verify /health and a 401 challenge on /mcp. Confirm the issuer and repeat the host worksheet. Record first and final evals with the deployed version. Use the full manual route for a zero-cost run.
3. Approve only after staging passes. Start with a test company. Check traces, errors, rejection rate, queue backlog and p95 latency before increasing exposure. Stop on an isolation failure.
4. For a rollback drill on staging, note the current version, introduce an innocuous version label, deploy and restore the previous Worker version using the version history. Re-run health, sign-in, a sales read and one reversible write. Confirm no duplicate events. Reverting a Worker does not roll back data. Prefer backward-compatible additive migrations and a reviewed forward fix.
5. Save version IDs, timestamps, outcome, operator and redacted evidence. Leave this unchecked until the drill occurs.

- [ ] Staging deployment and real client tests passed.
- [ ] Rollback rehearsal recorded.
- [ ] Production manually approved and verified.

## Staging isolation gate

Before promoting this step, prepare two test-only users on its staging Worker. Create a unique order for Cedar and a different order for River through their own accounts. Do not use the shared sample IDs. Keep both records stable for the release. Store their IDs as the staging environment variables `CEDAR_TEST_ORDER` and `RIVER_TEST_ORDER`. Store short-lived OAuth access tokens for the corresponding staging test users as the environment secrets `STAGING_CEDAR_TOKEN` and `STAGING_RIVER_TOKEN`. Use the minimum sales read scope and the exact staging resource audience. Never commit them.

After the anonymous smoke check, `node scripts/verify-isolation.mjs` reads each order as its owner and as the other company on this step's staging workers.dev origin. Both positive reads must match. Both crossed reads must produce the missing-record tool error. A bad token, wrong origin, timeout, generic service error or missing fixture blocks promotion. Refresh expired test sessions privately before retrying. This narrow live check complements the full local isolation suite and browser checks.

## Local search rollback rehearsal

Run `node scripts/local-rollback.mjs` in this folder with Git history available. The test loads only the earlier search module from 49c945b and switches from old to current, back to old, then reapplies current against the same disposable database. With deliberately unhelpful embeddings, the desk lamp match count was 0, 1, 0, 1. Each phase checked OAuth sign-in, two sales rows and anonymous refusal. A single private draft item survived the reversal, clearing the draft worked and the event list stayed unchanged. The local rehearsal passed.

This does not roll back a Cloudflare Worker or change the database schema. The separate hosted staging environment, promotion and Cloudflare version rollback remain unverified.

## December 28 staging preflight

The Cloudflare inventory returned ten D1 databases and no matching Step 18 staging Worker. Both staging health and MCP returned 404. The [free D1 limit](https://developers.cloudflare.com/d1/platform/limits/) is ten. Keep staging isolated. No production bindings were repurposed. Rerunning `node scripts/local-rollback.mjs` passed the search reversal, reapplication, OAuth, order, draft and event assertions. Hosted rollback remains pending.

## Hosted search rollback lab

On December 28, 2026 a [dedicated Worker](https://learn-mcp-step-18-rollback-lab.umar050710.workers.dev/probe) ran the Step 18 find_products handler against a fixed query. A test adapter captured its fourth SQL parameter without connecting to a database. The Worker has no access to the production application, accounts or order data.

| Cloudflare traffic switch | Worker version | Observed phrase |
| --- | --- | --- |
| Current | 065a0086-ac19-4d4f-a86a-f7c98050c3e7 | reading at night |
| Rollback to search from 49c945b | f8172c7a-59d7-467c-adb8-8d00716918be | null |
| Restore current | 065a0086-ac19-4d4f-a86a-f7c98050c3e7 | reading at night |

Run `node rollback-lab/exercise.mjs` to check the current probe. Only the explicit `--exercise` flag changes lab traffic. The script targets these two existing versions in this account. To reproduce the build, install Step 18 dependencies and make them available under rollback-lab/node_modules. Copy src/search.ts from the selected revision to rollback-lab/revision.ts and run the cf build command inside rollback-lab. The generated revision and build outputs are ignored.

This demonstrates Cloudflare version rollback of one component. Full staging still needs isolated storage, OAuth and tenant checks. The account has nine of ten [free Hyperdrive configurations](https://developers.cloudflare.com/hyperdrive/platform/limits/) in use, leaving one for two required databases. No production Worker was rolled back.

## December 29 staging preflight

At a8ab3c4, verify 18 passed 34 simulated tools, 12 retrieval cases, six Worker tests and the two-company release gate. The local rollback and reapply check passed, including OAuth, order reads, draft recovery and unchanged events. The staging build compiled with temporary placeholder IDs. Those IDs cannot be deployed.

The staging health check returned HTTP 404. Inventory showed 10 of 10 D1 databases and 9 of 10 Hyperdrive configurations used. A separate D1 and two Hyperdrive connections require one more free slot of each kind than is available. No existing resources were replaced. After capacity is available, provision isolated bindings, rebuild with the real IDs, run staging-smoke.mjs and verify-isolation.mjs, and test rollback on the complete staging Worker before promotion.

## Live free staging

On December 29 the [staging Worker](https://learn-mcp-step-18-staging.umar050710.workers.dev/health) returned 200 and the [MCP endpoint](https://learn-mcp-step-18-staging.umar050710.workers.dev/mcp) returned 401 with OAuth discovery for anonymous requests. Four fictional accounts signed in. A River account received 403 when selecting Cedar. The member was denied the admin tool. Shared and dedicated order lists and pagination passed.

The initial live check created one fictional C1 order for two P1 units per company. The existing verify-isolation gate checked each company's own order and required a generic unavailable response for the other company's ID in both directions.

### Deployment and limits

For this variant set STOCKROOM_STAGE=staging and FREE_STAGE=1, the staging APP_ORIGIN and its own KV_ID. Use the staging Worker only. Cloudflare stores AUTH_SECRET, CONFIRM_SECRET, STAGE_SHARED, STAGE_ENTERPRISE and STAGE_SEED as secrets. The two connection strings use TLS and restricted logins in separate databases in a dedicated Neon project. The login Durable Object executes the trusted operator seed once on first use, after loading the auth and directory schemas. Supply only reviewed organization, user, hashed credential and membership inserts for fictional accounts. Never use user input as seed SQL. Bulk operations on the login adapter are unsupported.

This saves a D1 slot and two Hyperdrive bindings. The free variant uses direct PostgreSQL connections, so connection latency and capacity differ from production. It has separate login state, cache, queues and workflow. Production keeps its existing bindings. The CLI deployed staging. The stockroom-staging Actions environment still needs configuration before automated releases.

### Rollback evidence

| Traffic | Worker version | Health marker |
| --- | --- | --- |
| Current | 1b56b40d-027c-4bfa-aedb-a878369c2d33 | sqlite-v2 |
| Previous | d25635ec-f098-4c1c-8f15-c40423ef3a31 | absent |
| Restored | 1b56b40d-027c-4bfa-aedb-a878369c2d33 | sqlite-v2 |

Run `node scripts/staging-rollback.mjs` for a read-only probe. The --exercise option changes staging traffic. Review both pinned IDs against the current deployment before using it again. The script restores the recorded version in a finally block. Production traffic and database migrations were unchanged.
