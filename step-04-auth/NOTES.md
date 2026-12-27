https://learn-mcp-step-04.umar050710.workers.dev/mcp

Route: FDE Hackathon
Hours: in class ___ · at home ___ · total ___
Defence video: pending

# Step 04 · Sign-in and roles

This is a technical draft for the student to review. Rewrite the explanation in your own words and record your own results before submitting.

Better Auth handles sign-in, company choice and consent. OAuth gives a client a scoped grant to this server. Company SSO can authenticate the person upstream after an operator provisions a provider. A real OIDC callback and invitations need verification on a test domain. Enterprise-managed authorization would use a signed identity assertion instead of interactive consent. Never accept an ID-JAG without key, issuer, audience, expiry, subject and existing email mapping checks and issuing a separate local token. No ID-JAG exchange is enabled.

## Live test on 23 December 2026

Anonymous access returned 401 with a resource metadata URL. Discovery returned the correct endpoint. Two Cedar users completed sign-in, company choice, consent and token exchange. The River administrator received 403 when selecting Cedar. The Cedar administrator listed two members and saved, read and deleted a fictional note. Cedar staff could neither list members nor read that private note by its ID.

The deployed authorization endpoint can return a JSON redirect for a fetch client. The test adapter now accepts the JSON destination or the browser Location header, and checks its origin. A direct API test does not demonstrate that either chat client rendered the flow.

## Hosted setup

Use a separate D1 database with `db/auth.sql` and `db/directory.sql`, and a KV namespace solely for this Worker. Configure `APP_ORIGIN`, `AUTH_DB_ID` and `KV_ID`. Provide a private `AUTH_SECRET` through Cloudflare. Provision fictional members with hashed passwords and distinct memberships. Public registration is disabled. No credentials belong in this repository.

## Run locally

From the fork root, run `node stockroom.mjs start 4` and open [the local console](http://127.0.0.1:4504/). The MCP path is `/mcp`. Stop with Ctrl+C. Run `node stockroom.mjs test 4` to exercise the local suite. All records reset at restart. Use Alex and choose Cedar first.

Use Alex, choose Cedar and save a private note. Sign out through Switch company. Try reading its ID as Sam.

## Hosted follow-up · 24 December 2026

The client metadata registry was empty. Version 23a413ae-7d88-40b0-bfac-98e58cc0cbed includes reviewed metadata for Claude and ChatGPT. Anonymous access returned a Bearer challenge and both authorization requests led to the correct login page. The [local tests](../scripts/stockroom-clients.test.mjs) also reject incorrect callbacks and unknown clients. Real client sign-in and the private note exercise still require evidence.

## ChatGPT scope check

A subsequent ChatGPT reconnect requested sales:read alone. Worker 26c2ca63-858e-4a18-9601-9a8defd2123a now declares OAuth scopes on each tool. A local regression and a hosted client test confirmed a read-only token cannot create a note and receives an insufficient_scope challenge requesting sales:read and sales:write. ChatGPT write access still needs verification.

### Earlier results

[ChatGPT read test](chatgpt-read.png) shows an authenticated list of zero notes. The same connection received a 403 when creating a fictional note, so there was no note to retrieve. The initial challenge advertised read access only. Worker version `e960a4f1-f5cc-482c-b206-6050c3a39185` now advertises both `sales:read` and `sales:write`. The server still checks permissions per tool. The live anonymous challenge and the local regression test confirm both scopes are advertised. A new authorization and successful create and read-back in ChatGPT are still needed.

[Claude Desktop](claude.png) connected after browser authorization. It created the fictional Cedar handoff note and retrieved the same title and body. This single-account check does not establish isolation between users.

## Student evidence

- [ ] Review the [complete step checklist](README.md#submission-checklist), repeat the tests and write down what actually happened.
- [ ] Screenshots are committed in this step's folder as `claude.png` and `chatgpt.png` (add more files if you need them, and crop out anything private), showing signing in and using your own notes in **Claude** and **ChatGPT**

- [ ] Complete the [required defence](../SUBMITTING.md) for this checkpoint.

## Reflection

- What I learned:
- What was hard, and how I got past it:
- What I will learn next on my own:
