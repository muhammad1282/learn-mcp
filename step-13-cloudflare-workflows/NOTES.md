https://learn-mcp-step-13.umar050710.workers.dev/mcp

Route: FDE Hackathon
Hours: in class ___ · at home ___ · total ___

# Step 13 · Approval workflow

This is a technical draft for the student to review. Rewrite the explanation in your own words and record your own results before submitting.

A run ID points to a company-scoped record. Pages of 100 order lines feed monthly, product and customer totals in integer cents. An approval is checked again before publishing. Demoting the approver must refuse publication. Real workflow retries and timeouts need a hosted exercise.

## Run locally

From the fork root, run `node stockroom.mjs start 13` and open [the local console](http://127.0.0.1:4513/). The MCP path is `/mcp`. Stop with Ctrl+C. Run `node stockroom.mjs test 13` to exercise the local suite. All records reset at restart. Use Alex and choose Cedar first.

Start a 2026 report. Refresh until waiting. Approve as a company admin and check that the report publishes.

## Hosted API checks

The hosted Worker rejected anonymous calls and returned login redirects for the Claude and ChatGPT client IDs. A separate test client completed OAuth with fictional accounts, checked company membership, paged through orders, compared Cedar and River policy answers and read the draft. The shared D1 login tables use the prefix s13_. Each deployment has access to the same D1 binding, so these prefixes provide naming separation only. Cloudflare registered the sales report workflow.

## [ChatGPT test](chatgpt.png)

The 2026 Cedar workflow queued, waited at 85% and reached 100% after approval. The [published report](chatgpt-report.png) and the status history share the same report ID. Total sales were USD 24,767.

## Claude workflow check

The [Claude timeline](claude.png) tracks the Cedar 2026 report. The [two widget states](claude-report.png) show the same run waiting for approval and then published. Stockroom independently returned published at 100% for run b61e490f-88f1-40b0-a44a-42da98b17257. This run did not test a role demotion during approval.

## Student evidence

- [ ] Review the [complete step checklist](README.md#submission-checklist), repeat the tests and write down what actually happened.
- [ ] Screenshots are committed in this step's folder as `claude.png` and `chatgpt.png` (add more files if you need them, and crop out anything private), showing a report being started, checked until it finishes, and approved in **Claude** and **ChatGPT**
- [ ] Authority at run time: a test demotes the approver between approval and publish, and the report is not published

## Reflection

- What I learned:
- What was hard, and how I got past it:
- What I will learn next on my own:
