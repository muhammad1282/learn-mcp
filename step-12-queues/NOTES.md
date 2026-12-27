https://learn-mcp-step-12.umar050710.workers.dev/mcp

Route: FDE Hackathon
Hours: in class ___ · at home ___ · total ___

# Step 12 · CSV imports

This is a technical draft for the student to review. Rewrite the explanation in your own words and record your own results before submitting.

The importer accepts simple, unquoted customer, product and quantity rows. Every group of at most 50 rows carries the original actor and company. A unique row number prevents repeat work. The consumer checks authority on each batch. Retry and dead-letter paths have local test cases.

## Run locally

From the fork root, run `node stockroom.mjs start 12` and open [the local console](http://127.0.0.1:4512/). The MCP path is `/mcp`. Stop with Ctrl+C. Run `node stockroom.mjs test 12` to exercise the local suite. All records reset at restart. Use Alex and choose Cedar first.

Paste examples/orders.csv into bulk_import_orders as a JSON string. Copy the ID into get_import_status and inspect rejected rows.

## Hosted API checks

The hosted Worker rejected anonymous calls and returned login redirects for the Claude and ChatGPT client IDs. A separate test client completed OAuth with fictional accounts, checked company membership, paged through orders, compared Cedar and River policy answers and read the draft. The shared D1 login tables use the prefix s12_. Each deployment has access to the same D1 binding, so these prefixes provide naming separation only. A live two-row CSV import completed with one rejected row (negative quantity) and one accepted row.

## [ChatGPT test](chatgpt.png)

Cedar imported two rows in one request. C1,P1,1 succeeded. Row 2 (C1,P1,-1) failed validation. The final status counted one success and one failure.

## Claude import check

[Claude Desktop](claude.png) started job 6cb47e05-15e5-4861-8d3d-0764b50de083 once and checked its status. A separate get_import_status read confirmed both rows finished. C1,P1,1 succeeded. Row 2 used the same customer and product with quantity -1 and returned "Invalid customer, product or quantity". This checks mixed validation results, not mid-import membership removal.

## Student evidence

- [ ] Review the [complete step checklist](README.md#submission-checklist), repeat the tests and write down what actually happened.
- [ ] Screenshots are committed in this step's folder as `claude.png` and `chatgpt.png` (add more files if you need them, and crop out anything private), showing a bulk import being started and its status (including failed rows) in **Claude** and **ChatGPT**
- [ ] Authority at run time: a test removes the user mid-import, and the remaining batches are refused instead of written

## Reflection

- What I learned:
- What was hard, and how I got past it:
- What I will learn next on my own:
