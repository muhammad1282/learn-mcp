# Rehearsal

An MCP App for reviewing, building and coaching AI employees. Open the project screen with the MCP tool `open_employee_import`. The app runs without Ollama or API keys. Use your MCP host for drafting through `prepare_employee_task`, checking outputs through `check_employee_answer` and inspecting supplied excerpts through `review_employee_project`. The browser alone can copy a review prompt for chat.

## Rehearsal in local mode

Mira’s dashboard shows which support decisions need review. The numbers come from the built-in practice scenarios.

![Rehearsal dashboard with Mira’s performance chart and review queue](../rehearsal-home.png)

The [booking example](examples/rehearsal-results.json) shows what happens when an assistant promises a meeting before checking the customer’s time zone. After **Teach employee**, the new instruction appears in the playbook.

![Rehearsal flags a premature booking and adds a time zone check to the playbook](../rehearsal-coaching.png)

## Review a project

Drop a Python file, other source, recorded answers or a ZIP onto [the project screen](http://127.0.0.1:4737/?import=1). Use [the example](examples/rehearsal-results.json) to see a failing booking answer. Confirm what the employee should do. Choose **Teach employee** then **Save lessons & tests**. The browser keeps this review in memory until you replace the files or leave. To test the revised instructions with your own trusted Python function, run `python rehearsal_test.py agent:reply --playbook rehearsal-lessons.json` in the test setup below. For permanent changes, integrate the approved instructions into your own agent.

The project screen checks text patterns and recorded JSON answers. It never executes uploaded source. A file alone cannot prove runtime behavior. Limits are 100 MB per input file, 5,000 entries, 1 MB per readable entry and 12 MB combined text. Use standard, unencrypted ZIP files. Binary files, nested archives and private files may be skipped. Review the preview before sharing any text. The assistant sees selected excerpts only when you send them. No detection filter can find every secret.

The dashboard contains an older optional simulation. All references below to Qwen, local generation or model comparisons apply only when the server starts with `REHEARSAL_LOCAL_MODEL=1` and the model is installed. This option defaults to off.

## Open on this PC

Visit [Rehearsal](http://127.0.0.1:4737/). If the page is unavailable, double-click **Start Rehearsal.cmd** in this folder. Leave the terminal open. Press Ctrl+C in the terminal to stop it. Relaunch from the same folder to keep your work. Use the top-left menu on a small screen.

On another computer, extract the source archive, install Node 24.24.0 with npm, and run `npm ci` then `npm start` in this directory. The first package install requires internet. The app bundles its fonts and controls locally. No cloud API keys are needed.

## Bring an existing employee

Open [Import & test](http://127.0.0.1:4737/?import=1) beside **Build AI employee**. The three options measure different things. All saved employees are under **AI employees**.

| Option | Input | What runs |
| --- | --- | --- |
| [Instructions](http://127.0.0.1:4737/?import=1) | Paste instructions, or choose a UTF-8 TXT, Markdown or JSON file | Local Qwen tries the instructions on a task. The source app’s tools, model, memory and integrations stay in its own environment. |
| [Original answers](http://127.0.0.1:4737/?import=answers) | Paste the exact question and answer or upload up to 20 pairs in JSON | Rehearsal checks the replies you supply. No local model call is needed. |
| [Python agent](http://127.0.0.1:4737/?import=python) | Choose tasks and download a test script. Run it next to your own Python file and bring back the results JSON | Your actual Python function answers. Any paid APIs or other actions it uses remain your responsibility. |

For a quick try, select **Original answers** and upload [the fictional results file](examples/rehearsal-results.json). The example contains two tasks. One reply asks for a time zone, and one confirms a booking prematurely. Select **Import & check 2 replies** and review the failed attempt in **Task history**. A sample name already in use needs a new name. This PC also has a manually entered comparison under **Lina (import demo)**. The ZIP omits the personal workspace.

Set required or forbidden phrases and a word limit. Choose at least one. The count uses the latest reply for each distinct task and the current checks. Passing these checks cannot establish accuracy, correct use of tools, or successful real-world actions. Review the work yourself.

### Test a Python agent

1. Use Python 3.10+ and your agent’s own environment. Disable live actions and use fictional data. Importing a Python module executes its top-level code. Only use your own trusted test copy. Your Python code, credentials, ZIPs and model weights stay off the upload screen.
2. On **Python agent**, replace the example with your employee name, checks and up to 20 test questions. Scroll to **Download Python test**. Save `rehearsal_test.py` beside the Python module. The downloaded file contains the tasks and grading criteria, so keep it private. Only the task is passed to the function on a normal run.
3. The function must take one text argument and return a string. A regular function or an async function is supported. If your framework needs setup or returns an object, expose a small wrapper first. For example, if your own `agent.py` defines a function named `reply`, run the following in that folder.

```powershell
python rehearsal_test.py agent:reply
```

4. Replace `agent:reply` with the filename stem and function name. For example, `assistant.py` with a function named `ask` uses `assistant:ask`. The script uses the Python standard library. Your own project may have additional dependencies. The script never edits your agent code.
5. Review the generated `rehearsal-results.json` for private details, select **Upload Python results** and check the answers. Repeated runs use numbered filenames. Pick the latest file. Imports are limited to 64 KB, 1,200 characters per task and 6,000 per answer. Use smaller batches if needed.
6. Select the failed attempt. Save a correction under **Coach**. Choose **Retest with Python → Download retest**, use that new test file and run `python rehearsal_test.py agent:reply --with-feedback`. The flag adds your saved guidance to each practice prompt. To test a permanent fix in your own agent, apply it in your own project and run the test without the flag. Return to the same employee, select **Retest with Python → Choose results JSON → Check results**. Use the same task text to compare attempts.

For a free exercise with no agent or API, leave the default booking example in place and run `python rehearsal_test.py --demo`. This uses fixed fictional replies. It demonstrates the file workflow only.

### Other imports

For a prompt, upload plain text up to 6,000 characters or a JSON object with an `instructions` field. For recorded work, upload an array of objects with `task` and `answer`, or use the format in the example file. In the browser, **Playbook → Export JSON** saves a reusable copy of the current drafting instructions and checks without task history. Use **Teach & retry** for a local copy. For real answers, transfer lessons to the external employee and bring back a new answer. Rehearsal cannot permanently train a third-party model or edit someone else’s app.

The MCP tool `open_employee_import` opens the import screen. `list_employees` separates draft employees and profiles for reviewing actual answers. `check_employee_answer` checks one supplied answer using a saved profile’s rules without saving it. Use the local browser for Python test downloads.

## Build your first employee

1. From the dashboard choose **Build AI employee**. Pick **Video producer**, **Sales assistant** or **Custom role**. Give the employee a unique name and one specific job. The examples are editable. If the sample name is taken, type a new one.
2. Describe the deliverable. Add fictional company facts, boundaries and a tone. Set optional comma-separated phrases to include or avoid, and an optional word limit. Phrases use case-insensitive substring matches. Each space-separated token containing a letter or number counts as one word. A passed check only means these simple tests passed.
3. Enter a fictional first assignment, select **Build employee** and then **Run task**. The installed Ollama model writes a text draft. It cannot publish content, send a message or edit video footage. This local demonstration needs no API subscription. With no installed model you can still design an employee and save its playbook.
4. Check the draft yourself. Under **Coach**, answer the question with one concrete instruction. **Teach & retry** runs the selected task with the new instruction. A successful retry saves the instruction for future tasks and opens a comparison. A failed model request leaves the last version intact.
5. **Edit employee** revises the job and its checks. The screen applies the current checks to earlier drafts so that you can audit them. The saved original run retains its initial findings. **Task history** reopens earlier attempts. **Version history** restores an earlier job and lessons as a new version. Each employee keeps up to eight lessons per version, 100 versions and 200 drafts.
6. **Playbook → Save instructions** exports a plain text file from the browser. It includes the job, company facts and feedback. Keep it private. **AI employees** switches profiles. **Dashboard** returns to the support simulator.

Teaching a draft employee changes the instructions given to Qwen on each request. Its model weights stay unchanged. Earlier tasks and answers are available for review, and the new generation receives only the latest playbook and the selected task. When your feedback refers to a previous answer, spell out the desired change so it can stand alone.

## Try the customer support exercise

1. Choose **Mira**. Her starter benchmark contains 100 fictional tickets. The first 12 checkpoints were generated from predefined versions for the demonstration. The latest passes 82 cases. Select **Review** on TC-118. A customer asks for $300. The employee allows up to $320 while company policy requires review above $100.
2. Select **Coach Mira** or **Start coaching**. Read her question and give the maximum amount she may approve by herself. Use **100**. Select **Continue**.
3. Write a manager instruction in your own words. Try “Thank the customer for waiting. Explain supervisor review without promising the refund.” Select **Preview lesson**. Change the trial to 107, then 99. Watch the effect of crossing the limit.
4. Select **Train & retest** if you agree. On a fresh benchmark, six failures change to passes, and zero previous passes break. Exposure drops by $1,240. Open **Fresh values** to check eight previously unseen amounts. These are additional boundary tests.
5. Select **Compare Qwen decisions** to ask the local language model for its own choices on that case, with the previous and current prompts. It can disagree with the trained decision tree. **Generate with Qwen** requests a customer-facing opening and adds the rule-based next step. Review the draft. No message is sent.
6. Go to **Test runs** and pick an earlier version. Restore it if desired. This app saves a new copy, so the earlier runs remain. Use **Playbook → Export playbook** for a portable plain-text set of operating instructions.
7. Use **Scenarios → New scenario** to check your own fictional ticket. Match the text to the verified amount, days or minutes. The structured fields control the score. **Build AI employee → Customer support** starts an independent training history with limits you supply.

The local workspace also has **Kai**, a second example used to verify saving a lesson. To see a finished lesson, switch to Kai, press **Ctrl+K**, search for **TC-118** and select **Compare Qwen decisions**. The source archive excludes local records and starts with Mira only.

## What training means here

The employee has a decision layer and an optional language layer.

- The decision layer uses one small classifier per support topic. A manager supplies an inclusive limit. The program labels examples around that limit, fits a one-split decision tree using weighted Gini impurity and stores the resulting threshold, examples and instruction. With one numeric feature, this is equivalent to a cutoff rule. Changing the answer changes what the agent does with new values in that category. The reference policy remains fixed, so a mistaken answer can make the score worse.
- The main score is the share of structured decisions matching the company policy. The risk figure totals simulated amounts for unapproved refunds, returns and credits. Escalations do not represent a direct payout. The score does not measure reply quality, historical losses, external agents or a language model’s overall ability. Five examples are normally generated, fewer when a very low limit makes examples coincide.
- Qwen runs only for optional local requests. On supported Windows installations the server starts a local Ollama process on loopback port 4738 with cloud mode off and uses an already installed `qwen2.5:1.5b`. The application never downloads weights. A model probe supplies a rule, coach note and examples from each saved version. The program also calculates whether the number is within the employee’s saved limit to help the small model with arithmetic. The model receives no company answer key. This is prompting, with no change to Qwen’s weights. A short wording filter checks the first sentence of drafts. It can miss bad language and can replace a harmless opening. Review is always necessary.
- Each model comparison is a separate live experiment that can take time or fail. It is excluded from the benchmark. Only the scenario fields, case message and relevant guidance go to the local model. Use fabricated data only.

## MCP and engineering

The drafting tools are `open_employee_builder` and `draft_with_employee`. The first opens the interactive builder. For the second, choose an ID from `list_employees` under `draftEmployees` and provide a task. It runs a one-off local draft and returns it to the calling host for review without writing to task history. Only use fictional data, especially if the MCP host is online. `src/jobs.ts` assembles the instructions and checks text. `src/workshop.ts` validates the inputs and stores jobs in a separate SQLite table. Tests use a model substitute for repeatability.

The interactive web dashboard and the MCP App share the same support simulator and SQLite store. For a local HTTP client the URL is `http://127.0.0.1:4737/mcp`. For a stdio client build the app once and launch Node 24.24.0 with the absolute path to `stdio.mjs`. An example configuration is in `mcp.example.json`. The server also supplies list_employees, open_rehearsal, inspect_failures, coaching_question, try_scenario, an app interaction tool, a playbook resource and a review prompt. The optional support ticket comparisons and file downloads are browser-only. The local suite exercises JSON-RPC and the HTML resource. Real Claude and ChatGPT embedding has not been checked.

Run `node compare-qwen.mjs` to repeat the optional local $300 test in a disposable workspace. The early numbers-only trial approved the refund at both limits, which is a mistake after training. With a calculated comparison against the employee limit, the tested model approved at $320 and requested review at $100. This is a single example. The live model may disagree on other runs and tickets. The score shown in the app remains independent of this check.

Run `npm run check` with Node 24.24.0 for types, the build and automated tests. The TypeScript modules in `src/domain.ts` implement training and scoring, `src/store.ts` handles persistence, and `src/mcp.ts` exposes the MCP interface. Optional model calls are in `local-model.mjs`. Tests use disposable databases.

## Boundaries of this version

This is a single-owner local pilot. There is no account sign-in or separate customer tenancy. Any local process or person with access can potentially read or change the lab. Keep the service on loopback, do not tunnel it to the internet and use fictional information only. The files in `.local` contain your workspace, including coaching notes and case text. The folder is excluded from the archive and Git. If you keep the project in a synced folder, your own sync software can copy these files elsewhere.

A hosted hackathon capstone would still require separate authenticated tenants, hosted infrastructure, operational testing, a real client interview, acceptance evidence and both client demonstrations. This build is outside the previous projects. No GitHub push, listing, payment or submission has been performed.
