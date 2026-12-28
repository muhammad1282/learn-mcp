# Stockroom Step 18 verification

Local run on 23 December 2026 using Node 24.24.0. Repeat against the tagged revision and link the CI run and release version before sign-off.

| Level | Observed result | Evidence and next check |
| --- | --- | --- |
| Source | Typecheck, build and architecture check passed. An intentionally misplaced database import was rejected. | [Boundaries](ARCHITECTURE.md) and [negative control](scripts/check-architecture.mjs). Run `node stockroom.mjs verify 18` from the fork root. |
| Automated | Five Worker tests passed. The integration suite checked 34 tools, 18 tables and 12 retrieval cases. All 30 local evaluation fixtures validated. | [Integration suite](test/run.mjs), [tenant checks](test/tenancy/isolation.mjs) and [host results sheet](evals/choices-manual.csv). Model choice remains unmeasured. |
| Browser | Pending a hosted test with two test companies. | Pick a driver and record why. Use separate sessions. Save redacted views in `verification/browser/` with prompt, observed figures, HTTP status and console errors. |
| Domain | Ten independent local comparisons passed, including the cross-company refusal. | [Calculations and results](verification/oracle.md). Hosted comparisons remain open. |

## Failures and limits

The negative control produced `database driver | src/sales.ts:1`. The normal scanner then accepted the source. The emulator cannot establish the permissions of a deployed Neon role, real client behavior, business correctness or a successful rollback. Keep discrepancies visible until reviewed. Repeat the browser and domain checks on staging for each candidate release.
