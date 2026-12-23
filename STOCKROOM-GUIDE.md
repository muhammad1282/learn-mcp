# Stockroom · Your local guide to Steps 02–20

**Start with the finished sales demo, then learn one step at a time.** Stockroom is the bootcamp's practice business. [Rehearsal](step-21-capstone-mcp-app/NOTES.md) is the separate Step 21 capstone. You do not need to sell anything, enter payment details, or spend money to use this local lab.

## Open the demo on this PC

1. If it is running, go directly to [Stockroom](http://127.0.0.1:4520/). Otherwise double-click **Start Stockroom.cmd** in this folder. Wait for the message that Step 20 is running. Leave that window open. The first startup builds sample databases.
2. Select **Alex · Admin**, then **Cedar Trading · admin**. On a fresh run, check for **365 orders**, **USD 24,727** revenue and **67.75** average order. If the dashboard is already open, use **Switch company** to change companies or sign out.
3. Click a month, choose **View month’s orders**, sort the table and try the filter. Open **+ New order**. One Pocket notebook costs 8. The confirmation screen lets you cancel. To save a fictional order, type `CONFIRM`, click **Confirm**, copy the new ID and look it up with **All tools → get_order**.
4. Choose **Switch company → River Trading**. Alex is a member there. Try the same order ID. You should get a refusal. Switch back to Cedar. In **All tools**, try **search_sales_policy** with `{"query":"What discount can I offer?"}`. Expect the handbook and line 1. Try train tickets and expect no answer.
5. Choose **Start 2026 report**. Review the 20-unit estimate and confirm. Use **Refresh report** after the queued job runs. When it is waiting, **Approve publication** asks for the displayed run ID. Copy it exactly. Check the published figures with **get_report_status** using `{"run":"paste-the-id-here"}`.
6. Use **Plan** to see the quota. The web preview issues a simulated checkout reference. The separate billing exercise below demonstrates a signed completion. It never takes money. Use **Switch company → Sign out** to try **Sam** as staff, **Rida** as River admin or **Nora** on the dedicated database.
7. **Ctrl+C** stops a server you started. Restarting resets the accounts, sales changes, jobs and usage. These are practice records. Do not enter real customer information or expose this local server to the internet.

## Run a particular step

Open PowerShell in the root of the **codex/grading-review** checkout. These commands use the private Node installation already beside this folder on your PC. Step 02 opens on port 4502. Replace the step number with any number from 2 to 20. The address is printed when ready. For a different step, stop your previous practice server first or use a separate browser profile. Cookies on the same host can be shared between ports.

```powershell
$env:Path = (Resolve-Path '..\.tools\node_modules\node-win-x64\bin').Path + ';' + $env:Path
node stockroom.mjs start 2
```

Use another terminal in the same folder with the same Node setup for checks. Use a single step first. A full run takes several minutes. The demo does not need cloud credentials.

| Command | What happens |
| --- | --- |
| `node stockroom.mjs test 7` | Starts a private test lab, tries both permitted and refused actions and closes it |
| `node stockroom.mjs test` | Runs all 19 integration suites, including retrieval cases |
| `node stockroom.mjs check` | Generates Cloudflare types and checks TypeScript and architecture |
| `node stockroom.mjs build 20` | Builds the Worker through Vite and its Cloudflare plugin without publishing |
| `node stockroom.mjs verify 20` | Combines local tests, type checks, bundle and Workers runtime tests |
| `node step-20-billing-and-distribution/scripts/billing-demo.mjs` | Demonstrates refusal at 100 units, a signed fake upgrade and restored access in a fresh lab after the widget has been built |

On a new PC check out the review branch, install Node **24.24.0** with npm and run `npm ci` once at the root, then `node stockroom.mjs start 20`. Dependency installation needs internet. Skip the private Node path line on that PC. If you work in just one step, use `npm ci` inside that folder, then `npm start`. The launcher expects root dependencies. If port 4520 is busy, open the existing demo first.

## What you personally do, step by step

Click a number for its technical notes, full task link and specific screenshot target. Earlier steps deliberately have fewer tools. Steps 02–03 use a practice account. Sign-in begins at 04. Notes give way to sales in 05. In the early tool explorer select a tool, edit its JSON and press **Run tool**. Starting in Step 09 use **All tools**. In a JSON string write line breaks as `\n`.

| Step | Hands-on exercise | What to capture later in each real client |
| --- | --- | --- |
| [02 · Notes tools](step-02-tool-design/NOTES.md) | Save a note called Restock with the body Check paper. List notes, read it by ID, then delete only that note. | the model choosing the right notes tool |
| [03 · Resources and prompts](step-03-resources-and-prompts/NOTES.md) | Save a sales note. In the client attach its note:// resource and run summarize_notes with the sales tag. | a note attached as a resource and a prompt being run |
| [04 · Sign-in and roles](step-04-auth/NOTES.md) **Defence** | Use Alex, choose Cedar and save a private note. Sign out through Switch company. Try reading its ID as Sam. | signing in and using your own notes |
| [05 · Relational data](step-05-relational-databases/NOTES.md) | Use describe_schema and answer_business_question with monthly_revenue for 2026. Then run compare_designs. | the model explaining your schema and answering a business question |
| [06 · Safe order entry](step-06-neon-production/NOTES.md) | Run list_orders with limit 2. Put next into cursor. Create a sale for C1 and two P1 notebooks, then read its ID. | paging through orders and creating an order |
| [07 · Company isolation](step-07-multi-tenancy/NOTES.md) | Create an order as Alex in Cedar. Switch to River, use get_order with that ID and check it is refused. | two users in different companies each seeing only their own data, and of a cross-company request being refused |
| [08 · Policy search](step-08-semantic-search-pgvector/NOTES.md) **Defence** | Ask what discount Cedar allows. Ask the same in River. Then ask about train tickets. | a cited policy answer and an abstention |
| [09 · Interactive sales app](step-09-generative-ui-mcp-apps/NOTES.md) | Open Orders, sort Amount, filter the visible page, then try By month and + New order. | a React widget (table, chart or form) rendering in the chat |
| [10 · Sales review skills](step-10-skills-over-mcp/NOTES.md) **Defence** | Ask the client for a monthly sales review following the company playbook. Change a target as Alex and compare River. | the monthly-sales-review skill and a company playbook in use (or a note on client support if it isn't available yet) |
| [11 · Drafts and limits](step-11-durable-objects/NOTES.md) | Add P1 to a C1 draft twice. View it as Sam, return as Alex and submit. Test 21 quick edits in a fresh minute. | a draft order built over several messages and submitted, plus the rate-limit error |
| [12 · CSV imports](step-12-queues/NOTES.md) | Paste examples/orders.csv into bulk_import_orders as a JSON string. Copy the ID into get_import_status and inspect rejected rows. | a bulk import being started and its status (including failed rows) |
| [13 · Approval workflow](step-13-cloudflare-workflows/NOTES.md) | Start a 2026 report. Refresh until waiting. Approve as a company admin and check that the report publishes. | a report being started, checked until it finishes, and approved |
| [14 · Report tasks](step-14-tasks/NOTES.md) | Use generate_sales_report for 2025 to 2026. Confirm the range. Try cancellation on another run. | a report task running and finishing (or a note on client support if it isn't available yet) |
| [15 · Order alerts](step-15-events/NOTES.md) **Defence** | Watch order.created, save one order, then open my_alerts and list_recent_events. Check River separately. | an event being received (or a note on client support if it isn't available yet) |
| [16 · Security checks](step-16-security-hardening/NOTES.md) | Try a different company’s order and a changed confirmation. Save harmless instruction-like text in a playbook, read it and verify no action runs. | a refused request (wrong token or another user's data) and of the injection test passing, plus the server still working |
| [17 · Tests and logs](step-17-testing-and-observability/NOTES.md) | Run the architecture check and 30 practice cases. Record first and final client results in evals/ and inspect one tool trace. | passing CI, your eval results, and a trace of a tool call from **Claude** or **ChatGPT** |
| [18 · Release practice](step-18-deploy-and-test/NOTES.md) **Defence** | Read RELEASE.md. Run the local build and use MANUAL-TEST.md to practise a release and rollback before any public run. | your production server passing the cross-client test plan |
| [19 · Sales dashboard](step-19-generative-ui-dashboard/NOTES.md) | Ask for the 2026 overview, then only the March orders. Select a month to drill into that period. Run all 20 widget prompts. | two different intents producing two different dashboard widgets |
| [20 · Test billing](step-20-billing-and-distribution/NOTES.md) | Open Plan. Check usage after calling a tool. Review the simulated upgrade and run the automated cancellation and quota checks. | a usage limit being reached and of get_my_plan after a test-mode upgrade |

## How to explain it

- **What MCP does.** An AI client asks the server which operations are available. The model chooses a named tool with structured arguments. The server checks identity and permissions, validates the values and runs fixed queries. The result contains data and, where appropriate, a link to an interactive view. The local browser lets you try the same operations directly.
- **Why companies stay separate.** The authenticated session supplies a company and user. The application checks membership and sends only that company into a database transaction. Database row policies add a second check. A draft key also includes the user. Show the Cedar and River order test.
- **Why background jobs exist.** An import or report can take longer than one interaction. A saved ID lets you check progress. An approval is a separate action. Retrying a batch uses existing row identifiers, and a removed user must lose access.
- **What is simulated.** The lab runs SQLite, in-memory Postgres with pgvector and local jobs. It uses deterministic search features, simulated storage and signed test payment fixtures. Real Cloudflare services, Neon, identity providers, hosted embeddings, provider callbacks and native AI-client extension support still need validation. Browser actions are not a measure of model accuracy.

## What remains before a hackathon claim

1. **Now, locally.** Repeat the table in order. Use the original README in each folder as the source of requirements. Make one change you understand, rerun its test and explain why the result changed. Review any generated notes carefully. End each NOTES.md yourself with what you learned, what was hard and how you solved it, and what you will study next. Complete personal readiness checks from Step 00 and collect Step 01 evidence as well. Practice questions are separate from evidence.
2. **For the remaining deployments.** Review [release preparation](step-18-deploy-and-test/RELEASE.md), costs and quotas first. Deploy each claimed step separately and keep it reachable until grading. Give each its own real HTTPS /mcp address on line one of its notes. Do not put test passwords or keys in Git, notes, chat or screenshots. An AI client needs a reachable server. A 127.0.0.1 link is private to the machine.
3. **Use the two actual clients.** Reconnect to each step's URL and perform its exercise in Claude and ChatGPT. Save genuine, cropped `claude.png` and `chatgpt.png` in the corresponding step directory. Capture extra images if needed. Record unsupported features honestly where the README permits. A screenshot of this browser console alone does not satisfy the requirement.
4. **Run the evaluation sheets.** For the free route fill in [30 tool cases](step-17-testing-and-observability/evals/choices-manual.csv) twice in both clients and [20 dashboard cases](step-19-generative-ui-dashboard/evals/widgets-manual.csv). Keep first results even if they fail. Add a reason for the manual route. Run the [client matrix](step-18-deploy-and-test/MANUAL-TEST.md), collect real CI and trace evidence, rehearse a staging rollback and do a Stripe **test-mode** upgrade only. No live sale or public listing is required.
5. **Defend your work.** Steps **04, 08, 10, 15 and 18** have defence checkpoints. Follow each README and [submission instructions](SUBMITTING.md). Record your own demonstration, trace a tool from request to result, explain the isolation boundary and show your change. Allow up to five minutes per checkpoint. Step 21 has separate interview, demo, proposal and defence requirements.
6. **Publish only when ready.** Review the changes for private data. Commit and push your work and evidence to your own fork. Tag each completed step `step-NN-done` on its evidence commit and push that tag. Do not move a published tag or open a pull request on the bootcamp repository. Submit your own fork URL once through the organizer's form when ready. The announced deadline is 17 January 2027 at 11:59 PM PKT. Prioritize steps you can explain and demonstrate.

See [submission status](SUBMISSION-STATUS.md) for live checks and remaining evidence.
