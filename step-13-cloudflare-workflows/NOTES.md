**Live MCP URL pending.** Replace this line after checking your own deployment.

Route: FDE Hackathon
Hours: in class ___ · at home ___ · total ___

# Step 13 · Approval workflow

This is a technical draft for the student to review. Rewrite the explanation in your own words and record your own results before submitting.

A run ID points to a company-scoped record. Pages of 100 order lines feed monthly, product and customer totals in integer cents. An approval is checked again before publishing. Demoting the approver must refuse publication. Real workflow retries and timeouts need a hosted exercise.

## Run locally

From the fork root, run `node stockroom.mjs start 13` and open [the local console](http://127.0.0.1:4513/). The MCP path is `/mcp`. Stop with Ctrl+C. Run `node stockroom.mjs test 13` to exercise the local suite. All records reset at restart. Use Alex and choose Cedar first.

Start a 2026 report. Refresh until waiting. Approve as a company admin and check that the report publishes.

## Student evidence

- [ ] Review the [complete step checklist](README.md#submission-checklist), repeat the tests and write down what actually happened.
- [ ] Screenshots are committed in this step's folder as `claude.png` and `chatgpt.png` (add more files if you need them, and crop out anything private), showing a report being started, checked until it finishes, and approved in **Claude** and **ChatGPT**
- [ ] Authority at run time: a test demotes the approver between approval and publish, and the report is not published

## Reflection

- What I learned:
- What was hard, and how I got past it:
- What I will learn next on my own:
