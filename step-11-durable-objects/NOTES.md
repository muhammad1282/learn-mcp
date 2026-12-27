https://learn-mcp-step-11.umar050710.workers.dev/mcp

Route: FDE Hackathon
Hours: in class ___ · at home ___ · total ___

# Step 11 · Drafts and limits

This is a technical draft for the student to review. Rewrite the explanation in your own words and record your own results before submitting.

A user and company pair owns the draft. Editing renews its one-day deadline. The order ID includes the draft version so retries do not create duplicate sales. Cloudflare stores the timer in a Durable Object. The lab tests expiry with a fake clock.

## Run locally

From the fork root, run `node stockroom.mjs start 11` and open [the local console](http://127.0.0.1:4511/). The MCP path is `/mcp`. Stop with Ctrl+C. Run `node stockroom.mjs test 11` to exercise the local suite. All records reset at restart. Use Alex and choose Cedar first.

Add P1 to a C1 draft twice. View it as Sam, return as Alex and submit. Test 21 quick edits in a fresh minute.

## Hosted API checks

Authenticated checks with fictional accounts returned separate Cedar, River and Summit order lists and non-overlapping pages. The handbook search returned 8% for Cedar and 3% for River. The workspace resource and order form passed API checks. Tool discovery included update_company_playbook. view_draft returned a draft with an items array.

## Claude draft and quota check

[Claude Desktop](claude.png) retained one P1 across messages. Adding another raised the total from USD 8 to USD 16. The third message submitted fictional order D-935c2252-cb84-4499-b4b4-ea7a925c0b13 once.

The test client cleared the empty draft 20 times. Write 21 returned a 44-second retry delay. [Claude verified the empty draft](claude-limit.png) and tried one clear during the same window. The server refused it with 25 seconds remaining. No retries or further orders were requested.

## ChatGPT draft and quota check

In the [three-message test](chatgpt.png), Cedar’s draft retained the first P1 item when a second was added. The total rose from USD 8 to USD 16. The fictional order was submitted once.

A direct client cleared an empty draft 20 times in one window. The server refused write 21 with a 45-second retry delay. [ChatGPT then checked the empty draft](chatgpt-limit.png) and received a 26-second retry delay on a single clear attempt. No additional orders were placed.

## Student evidence

- [ ] Review the [complete step checklist](README.md#submission-checklist), repeat the tests and write down what actually happened.
- [ ] Screenshots are committed in this step's folder as `claude.png` and `chatgpt.png` (add more files if you need them, and crop out anything private), showing a draft order built over several messages and submitted, plus the rate-limit error, in **Claude** and **ChatGPT**

## Reflection

- What I learned:
- What was hard, and how I got past it:
- What I will learn next on my own:
