https://learn-mcp-step-14.umar050710.workers.dev/mcp

Route: FDE Hackathon
Hours: in class ___ · at home ___ · total ___

# Step 14 · Report tasks

This is a technical draft for the student to review. Rewrite the explanation in your own words and record your own results before submitting.

The client can keep a task ID and poll for progress. Long ranges wait for an answer. Authorizing a response, stopping a run and reading a result all check ownership. Use the ordinary report tools if a client has no Tasks extension. Verify native extension negotiation separately.

## Run locally

From the fork root, run `node stockroom.mjs start 14` and open [the local console](http://127.0.0.1:4514/). The MCP path is `/mcp`. Stop with Ctrl+C. Run `node stockroom.mjs test 14` to exercise the local suite. All records reset at restart. Use Alex and choose Cedar first.

Use generate_sales_report for 2025 to 2026. Confirm the range. Try cancellation on another run.

## Hosted API checks

The hosted Worker rejected anonymous calls and returned login redirects for the Claude and ChatGPT client IDs. A separate test client completed OAuth with fictional accounts, checked company membership, paged through orders, compared Cedar and River policy answers and read the draft. The shared D1 login tables use the prefix s14_. Each deployment has access to the same D1 binding, so these prefixes provide naming separation only. Cloudflare registered the sales report workflow.

## [ChatGPT test](chatgpt.png)

The same Cedar report moved from queued to waiting at 85%. After approval it reached published at 100%. The three product totals add up to USD 24,751.

## Claude report check

The [2025-2026 request](claude.png) paused at input_required. After range confirmation, Stockroom reported waiting at 85%. Approval led to [publication at 100%](claude-result.png) for the same run. The three product totals sum to 24,775. Only 2026 months appeared. The source query uses inclusive start and end years, but this test did not establish whether Cedar has any 2025 orders.

Claude used get_report_status. Its statement about native Tasks support is unverified because the screenshot does not show protocol negotiation. This run also did not exercise cancellation or membership removal.

## Student evidence

- [ ] Review the [complete step checklist](README.md#submission-checklist), repeat the tests and write down what actually happened.
- [ ] Screenshots are committed in this step's folder as `claude.png` and `chatgpt.png` (add more files if you need them, and crop out anything private), showing a report task running and finishing (or a note on client support if it isn't available yet) in **Claude** and **ChatGPT**
- [ ] Authority at run time: a test removes the user while the task waits in `input_required`, and the task is cancelled instead of continuing

## Reflection

- What I learned:
- What was hard, and how I got past it:
- What I will learn next on my own:
