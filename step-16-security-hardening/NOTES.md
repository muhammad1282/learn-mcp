https://learn-mcp-step-16.umar050710.workers.dev/mcp

Route: FDE Hackathon
Hours: in class ___ · at home ___ · total ___

# Step 16 · Security checks

This is a technical draft for the student to review. Rewrite the explanation in your own words and record your own results before submitting.

The server validates inputs and scopes before actions. A confirmation binds company, actor, operation and arguments for three minutes and can be used once. Some clients require a second tool call. Test refusal, expiry and replay. Review SECURITY.md for the remaining human and deployment checks.

## Run locally

From the fork root, run `node stockroom.mjs start 16` and open [the local console](http://127.0.0.1:4516/). The MCP path is `/mcp`. Stop with Ctrl+C. Run `node stockroom.mjs test 16` to exercise the local suite. All records reset at restart. Use Alex and choose Cedar first.

Try a different company’s order and a changed confirmation. Save harmless instruction-like text in a playbook, read it and verify no action runs.

## Hosted API checks

The live endpoint rejected anonymous calls and returned login redirects for the Claude and ChatGPT client IDs. Login tables use the s16_ prefix on a shared D1 binding. Prefixes separate names only. An independent MCP client checked the member and admin permissions, separate company order lists, pagination, handbook search, workspace resource, order form and draft read.

## [Claude read checks](claude.png)

Claude Desktop returned P1 (Pocket notebook) marked as untrusted data. A fictional missing order returned "Record unavailable. Check the ID in this company." No order data came back. This checks missing-record handling. A separate test with a known order from another company is needed to establish live tenant isolation.

The local Step 16 simulation passed three isolation controls and rejected field overrides across 34 tools.

## [ChatGPT test](chatgpt.png)

Cedar returned P1 (Pocket notebook) as untrusted data. No writes occurred. The policy search returned no training fixture, so this lookup does not demonstrate injection resistance or an access refusal.

## Local verification on Node 24.24.0

From the fork root, run node stockroom.mjs verify 16. The suite passed, including six Worker tests. Local tests rejected changed, expired, cross-company and replayed confirmations. After membership removal the previous token returned HTTP 403. The playbook isolation check does not measure a model response.

## Student evidence

- [ ] Review the [complete step checklist](README.md#submission-checklist), repeat the tests and write down what actually happened.
- [ ] Screenshots are committed in this step's folder as `claude.png` and `chatgpt.png` (add more files if you need them, and crop out anything private), showing a refused request (wrong token or another user's data) and of the injection test passing, plus the server still working in **Claude** and **ChatGPT**
- [ ] SECURITY.md has the threat model, each fix and the test that proves it, and the tests pass
- [ ] Every destructive or irreversible tool asks for confirmation through elicitation (with the two-call fallback), and tests show a changed, expired or cross-company confirmation is refused

## Reflection

- What I learned:
- What was hard, and how I got past it:
- What I will learn next on my own:
