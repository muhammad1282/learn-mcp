https://learn-mcp-step-10.umar050710.workers.dev/mcp

Route: FDE Hackathon
Hours: in class ___ · at home ___ · total ___
Defence video: pending

# Step 10 · Sales review skills

This is a technical draft for the student to review. Rewrite the explanation in your own words and record your own results before submitting.

The shared skill provides a repeatable sequence. The company skill quotes current targets as data and uses private cache hints. Compare the results of an explicit monthly review with the simpler request for one chart. Record whether each host discovers and runs the skill.

## Run locally

From the fork root, run `node stockroom.mjs start 10` and open [the local console](http://127.0.0.1:4510/). The MCP path is `/mcp`. Stop with Ctrl+C. Run `node stockroom.mjs test 10` to exercise the local suite. All records reset at restart. Use Alex and choose Cedar first.

Ask the client for a monthly sales review following the company playbook. Change a target as Alex and compare River.

## Claude client support

[Claude Desktop](claude.png) reported that it could not load the monthly-sales-review or company-playbook SKILL.md resources in this session. The live sales and company settings tools returned USD 2,196 across 31 August 2026 orders and a USD 5,000 threshold. The USD 2,804 gap compares revenue with that setting. No playbook target was available, and neither skill was verified as running.

## ChatGPT client support

The [August 2026 review](chatgpt.png) reported that neither monthly-sales-review nor company-playbook was available as a SKILL.md file in this session. ChatGPT used the live sales and settings tools instead. Cedar revenue was USD 2,196, or 43.92% of the USD 5,000 settings threshold. The difference was USD 2,804. The playbook target was unavailable, so the threshold comparison does not establish that the company playbook ran.

## Hosted API checks

Authenticated checks with fictional accounts returned separate Cedar, River and Summit order lists and non-overlapping pages. The handbook search returned 8% for Cedar and 3% for River. The workspace resource and order form passed API checks. Tool discovery included update_company_playbook.

## Student evidence

- [ ] Review the [complete step checklist](README.md#submission-checklist), repeat the tests and write down what actually happened.
- [ ] Screenshots are committed in this step's folder as `claude.png` and `chatgpt.png` (add more files if you need them, and crop out anything private), showing the monthly-sales-review skill and a company playbook in use (or a note on client support if it isn't available yet) in **Claude** and **ChatGPT**

- [ ] Complete the [required defence](../SUBMITTING.md) for this checkpoint.

## Reflection

- What I learned:
- What was hard, and how I got past it:
- What I will learn next on my own:

## Hosted compatibility check · 2026-12-30

The Worker now also advertises a read-only monthly_sales_review tool for hosts that only discover tools. Pass a month such as 2026-01. The server reads the signed-in company's settings and compares recorded sales with the prior calendar month. A playbook target takes priority over the alert threshold. Missing sales stay null. Percentage change is omitted as a number when the base is missing or zero. The guide describes follow-up product and order checks that still require separate calls.

On the deployed Worker, an authenticated MCP client listed and fetched both native skills. It also discovered the new tool with readOnlyHint and checked January against get_sales_summary. Revenue was USD 2,037 against USD 5,000, leaving USD 2,963. The comparison month was December 2025. This verifies the server independently of a chat host's cached catalog.

A fresh ChatGPT web session initially reported the tool unavailable. After Refresh tools in plugin settings, another fresh session explicitly named monthly_sales_review and returned the same January revenue, target and shortfall. It correctly treated missing December sales as unavailable. This is the standard tool path. Native extension use inside ChatGPT remains unverified.
