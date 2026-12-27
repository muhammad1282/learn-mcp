https://learn-mcp-step-15.umar050710.workers.dev/mcp

Route: FDE Hackathon
Hours: in class ___ · at home ___ · total ___
Defence video: pending

# Step 15 · Order alerts

This is a technical draft for the student to review. Rewrite the explanation in your own words and record your own results before submitting.

The order and outbox record commit together. A queue delivers deduplicated alerts to current members. The first monthly threshold crossing has its own event ID. Polling and in-app subscriptions are implemented. Public push and arbitrary webhook destinations are disabled. In the local lab, queue draining is simulated.

## Run locally

From the fork root, run `node stockroom.mjs start 15` and open [the local console](http://127.0.0.1:4515/). The MCP path is `/mcp`. Stop with Ctrl+C. Run `node stockroom.mjs test 15` to exercise the local suite. All records reset at restart. Use Alex and choose Cedar first.

Watch order.created, save one order, then open my_alerts and list_recent_events. Check River separately.

## Hosted API checks

The hosted Worker rejected anonymous calls and returned login redirects for the Claude and ChatGPT client IDs. A separate test client completed OAuth with fictional accounts, checked company membership, paged through orders, compared Cedar and River policy answers and read the draft. The shared D1 login tables use the prefix s15_. Each deployment has access to the same D1 binding, so these prefixes provide naming separation only. Cloudflare registered the sales report workflow. The live list_recent_events call returned a rows array.

## [Claude event check](claude.png)

Claude Desktop called list_recent_events once. The order.created event matched the direct Stockroom lookup on order ID SO-ce016ab1-5be1-4a52-b5fc-92a9ddf11065, amount 8 and timestamp 2026-12-26T18:19:49.410Z. Polling retrieved the existing event without adding another order. Native push delivery remains unverified.

The local Step 15 suite passed three isolation controls and rejected field overrides across 34 tools. It simulated queue delivery.

## [ChatGPT test](chatgpt.png)

This ChatGPT session offered no native event listener. After one fictional USD 8 sale, polling list_recent_events returned order.created with the matching order ID. This verifies polling only. Push delivery remains unverified.

## Student evidence

- [ ] Review the [complete step checklist](README.md#submission-checklist), repeat the tests and write down what actually happened.
- [ ] Screenshots are committed in this step's folder as `claude.png` and `chatgpt.png` (add more files if you need them, and crop out anything private), showing an event being received (or a note on client support if it isn't available yet) in **Claude** and **ChatGPT**

- [ ] Complete the [required defence](../SUBMITTING.md) for this checkpoint.

## Reflection

- What I learned:
- What was hard, and how I got past it:
- What I will learn next on my own:
