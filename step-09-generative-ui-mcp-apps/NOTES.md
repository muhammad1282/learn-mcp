https://learn-mcp-step-09.umar050710.workers.dev/mcp

Route: FDE Hackathon
Hours: in class ___ · at home ___ · total ___

# Step 09 · Interactive sales app

This is a technical draft for the student to review. Rewrite the explanation in your own words and record your own results before submitting.

The MCP resource contains a bundled React app. A host supplies structured results and tool calls. Standalone mode calls the same registry through the authenticated console. Check the embedded table, chart and form again with real clients. A successful web render alone cannot establish host support.

## Run locally

From the fork root, run `node stockroom.mjs start 9` and open [the local console](http://127.0.0.1:4509/). The MCP path is `/mcp`. Stop with Ctrl+C. Run `node stockroom.mjs test 9` to exercise the local suite. All records reset at restart. Use Alex and choose Cedar first.

Open Orders, sort Amount, filter the visible page, then try By month and + New order.

## Hosted API checks

Authenticated checks with fictional accounts returned separate Cedar, River and Summit order lists and non-overlapping pages. The handbook search returned 8% for Cedar and 3% for River. The workspace resource and order form passed API checks.

## Claude widget check

[Claude Desktop](claude.png) rendered the interactive order history from list_orders. Clicking Amount changed the five visible values from 60, 32, 75, 24, 20 to 20, 24, 32, 60, 75. The arrow pointed up. This verified sorting on the visible page only. No order was created.

## ChatGPT widget check

The [orders widget](chatgpt.png) rendered inside the chat. Selecting Amount changed the first three visible amounts from 60, 32, 75 to 20, 24, 32 and displayed an ascending arrow. This checks sorting on the visible page. No order was created.

## Student evidence

- [ ] Review the [complete step checklist](README.md#submission-checklist), repeat the tests and write down what actually happened.
- [ ] Screenshots are committed in this step's folder as `claude.png` and `chatgpt.png` (add more files if you need them, and crop out anything private), showing a React widget (table, chart or form) rendering in the chat in **Claude** and **ChatGPT**

## Reflection

- What I learned:
- What was hard, and how I got past it:
- What I will learn next on my own:
