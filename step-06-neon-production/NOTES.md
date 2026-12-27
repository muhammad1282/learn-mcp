https://learn-mcp-step-06.umar050710.workers.dev/mcp

Route: FDE Hackathon
Hours: in class ___ · at home ___ · total ___

# Step 06 · Safe order entry

This is a technical draft for the student to review. Rewrite the explanation in your own words and record your own results before submitting.

Pagination uses date and order ID together, so matching dates do not skip each other. The transaction validates quantities and customer, looks up prices and commits header and lines together. Try a duplicate product and check there is no partial order. The database tests use a connector role and three deliberate, temporary defects. See test/tenancy/controls.mjs.

## Run locally

From the fork root, run `node stockroom.mjs start 6` and open [the local console](http://127.0.0.1:4506/). The MCP path is `/mcp`. Stop with Ctrl+C. Run `node stockroom.mjs test 6` to exercise the local suite. All records reset at restart. Use Alex and choose Cedar first.

Run list_orders with limit 2. Put next into cursor. Create a sale for C1 and two P1 notebooks, then read its ID.

## Which check detects the problem?

A permissive WITH CHECK allows a forbidden insert. The write test catches that. A transaction missing the tenant setting returns no data even for an authorized user. A positive read test catches that. A missing WHERE predicate can still pass a read test under row security. A separate SQL text check catches the missing explicit filter. The negative controls run only on the test database, and the changed policy rolls back before the next check.

## Hosted verification

Cloudflare version `a615ac1c-a693-4b74-87a3-ff091cacb5c4` connects to a separate Neon database through Hyperdrive. Step 05 cannot connect to that database or assume its `stockroom06_connector` role. The new role can insert orders and order items. The OAuth challenge advertises both sales scopes.

An authenticated MCP test loaded two pages of two orders with no repeated IDs. It created one fictional order for two units of P1 and retrieved the same order by ID. The River user could not select Cedar. Only the administrator could list Cedar members. The local nine-tool simulation and all three isolation controls also passed. The [ChatGPT run](chatgpt.png) returned SO-1364 and SO-1363 on page one, then SO-1362 and SO-1361 on page two with no overlap. The new fictional order for two P1 notebooks totaled 16.00. [Claude Desktop](claude.png) returned the same two pages without overlap. It created and retrieved fictional order SO-1bbeb0ea-165d-41c4-b4ab-ecc67d219ede. A separate lookup confirmed customer C1, product P1 and two units at 8.00 each, totaling 16.00.

## Student evidence

- [ ] Review the [complete step checklist](README.md#submission-checklist), repeat the tests and write down what actually happened.
- [ ] Screenshots are committed in this step's folder as `claude.png` and `chatgpt.png` (add more files if you need them, and crop out anything private), showing paging through orders and creating an order in **Claude** and **ChatGPT**
- [ ] Row-level security is forced on every business table, the connector role has no BYPASSRLS, and the data matrix and the query check pass and caught each planted bug

## Reflection

- What I learned:
- What was hard, and how I got past it:
- What I will learn next on my own:
