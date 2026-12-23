**Live MCP URL pending.** Replace this line after checking your own deployment.

Route: FDE Hackathon
Hours: in class ___ · at home ___ · total ___

# Step 07 · Company isolation

This is a technical draft for the student to review. Rewrite the explanation in your own words and record your own results before submitting.

A user can be an admin in Cedar and a member in River. The service reads current membership for the selected company. Summit uses a second local database. Test admin versus member settings, invitations, removal and the cross-company read. Review TENANCY.md and re-run hosted isolation tests later.

## Run locally

From the fork root, run `node stockroom.mjs start 7` and open [the local console](http://127.0.0.1:4507/). The MCP path is `/mcp`. Stop with Ctrl+C. Run `node stockroom.mjs test 7` to exercise the local suite. All records reset at restart. Use Alex and choose Cedar first.

Create an order as Alex in Cedar. Switch to River, use get_order with that ID and check it is refused.

## Student evidence

- [ ] Review the [complete step checklist](README.md#submission-checklist), repeat the tests and write down what actually happened.
- [ ] Screenshots are committed in this step's folder as `claude.png` and `chatgpt.png` (add more files if you need them, and crop out anything private), showing two users in different companies each seeing only their own data, and of a cross-company request being refused, in **Claude** and **ChatGPT**
- [ ] TENANCY.md has the isolation-model comparison, your decision and the test results

## Reflection

- What I learned:
- What was hard, and how I got past it:
- What I will learn next on my own:
