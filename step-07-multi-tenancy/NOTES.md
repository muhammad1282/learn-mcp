https://learn-mcp-step-07.umar050710.workers.dev/mcp

Route: FDE Hackathon
Hours: in class ___ · at home ___ · total ___

# Step 07 · Company isolation

This is a technical draft for the student to review. Rewrite the explanation in your own words and record your own results before submitting.

A user can be an admin in Cedar and a member in River. The service reads current membership for the selected company. Summit uses a dedicated database. Test admin versus member settings, invitations, removal and the cross-company read. See TENANCY.md.

## Run locally

From the fork root, run `node stockroom.mjs start 7` and open [the local console](http://127.0.0.1:4507/). The MCP path is `/mcp`. Stop with Ctrl+C. Run `node stockroom.mjs test 7` to exercise the local suite. All records reset at restart. Use Alex and choose Cedar first.

Create an order as Alex in Cedar. Switch to River, use get_order with that ID and check it is refused.

## Hosted verification

Cloudflare version `e14c5e01-292f-43c0-a556-94b156df13b5` uses two Hyperdrive bindings. Cedar and River share one Neon database. Summit uses a second database with a separate login. The Step 07 connector role is `stockroom07_connector`.

Four fictional accounts signed in through a direct OAuth test client. The Cedar administrator listed two members and the regular member was denied. A River user could not select Cedar. The test read two pages of two Cedar orders with no duplicate IDs. It created one fictional order, then retrieved it in Cedar. River and Summit each retrieved their own order lists but neither could retrieve the new Cedar order. This test covered the shared and dedicated routes. In ChatGPT, [Cedar](chatgpt-cedar.png) created and retrieved order SO-9cf706d1-1213-4ea1-be5d-d543e69ed669. The separate [River account](chatgpt.png) listed its own SO-1364 but received “Record unavailable. Check the ID in this company.” for the Cedar order. [Claude Desktop as Cedar admin](claude-cedar.png) listed SO-1364 and retrieved the same Cedar order with two units of P1. After reconnecting as the [River admin](claude.png), Claude listed SO-1364 in River. Looking up the same Cedar order returned "Record unavailable. Check the ID in this company." No product or quantity was disclosed. The failed lookup shown in Claude is the expected refusal.

## Student evidence

- [ ] Review the [complete step checklist](README.md#submission-checklist), repeat the tests and write down what actually happened.
- [ ] Screenshots are committed in this step's folder as `claude.png` and `chatgpt.png` (add more files if you need them, and crop out anything private), showing two users in different companies each seeing only their own data, and of a cross-company request being refused, in **Claude** and **ChatGPT**
- [ ] TENANCY.md has the isolation-model comparison, your decision and the test results

## Reflection

- What I learned:
- What was hard, and how I got past it:
- What I will learn next on my own:
