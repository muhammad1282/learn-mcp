**Live MCP URL pending.** Replace this line after checking your own deployment.

Route: FDE Hackathon
Hours: in class ___ · at home ___ · total ___
Defence video: pending

# Step 15 · Order alerts

This is a technical draft for the student to review. Rewrite the explanation in your own words and record your own results before submitting.

The order and outbox record commit together. A queue delivers deduplicated alerts to current members. The first monthly threshold crossing has its own event ID. Polling and in-app subscriptions are implemented. Public push and arbitrary webhook destinations are disabled. In the local lab, queue draining is simulated.

## Run locally

From the fork root, run `node stockroom.mjs start 15` and open [the local console](http://127.0.0.1:4515/). The MCP path is `/mcp`. Stop with Ctrl+C. Run `node stockroom.mjs test 15` to exercise the local suite. All records reset at restart. Use Alex and choose Cedar first.

Watch order.created, save one order, then open my_alerts and list_recent_events. Check River separately.

## Student evidence

- [ ] Review the [complete step checklist](README.md#submission-checklist), repeat the tests and write down what actually happened.
- [ ] Screenshots are committed in this step's folder as `claude.png` and `chatgpt.png` (add more files if you need them, and crop out anything private), showing an event being received (or a note on client support if it isn't available yet) in **Claude** and **ChatGPT**

- [ ] Complete the [required defence](../SUBMITTING.md) for this checkpoint.

## Reflection

- What I learned:
- What was hard, and how I got past it:
- What I will learn next on my own:
