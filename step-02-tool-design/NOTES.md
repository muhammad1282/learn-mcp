https://learn-mcp-step-02.umar050710.workers.dev/mcp

Route: FDE Hackathon
Hours: in class ___ · at home ___ · total ___

# Step 02 · Notes tools

This is a technical draft for the student to review. Rewrite the explanation in your own words and record your own results before submitting.

The four narrowly named actions separate discovery, reading and changes. An invalid UUID fails before storage. The deliberately vague example stays outside the registry. Try five requests separately. Save a reminder. List follow-ups. Read one ID. Delete one ID. Read that deleted ID and look for a safe error.

## Run locally

From the fork root, run `node stockroom.mjs start 2` and open [the local console](http://127.0.0.1:4502/). The MCP path is `/mcp`. Stop with Ctrl+C. Run `node stockroom.mjs test 2` to exercise the local suite. All records reset at restart. This early example uses a shared practice account.

Save a note called Restock with the body Check paper. List notes, read it by ID, then delete only that note.

## Live MCP test on 23 December 2026

A direct client discovered four tools, created a fictional follow-up, read it by ID, found it in the filtered list and deleted it. [ChatGPT](chatgpt.png) created the fictional follow-up Paper check 24K and read it back by ID. The saved title and body were verified before removing the temporary record. Claude evidence is pending.

Only use fictional data. Visitors share the public practice namespace. Any visitor can read or delete notes. The hosted Worker sets a 24-hour expiry on writes. Later steps add private accounts.

## Run the deployed version

Connect using the URL above. To repeat deployment, use `npm ci` here. Set `KV_ID` for this step alone and `APP_ORIGIN` to the HTTPS origin without `/mcp`. Run `npm run deploy` after checking the target.

## [Claude Desktop test](claude.png)

Claude created Cedar demo, listed the notes and retrieved the matching body with get_note. The note contained the requested three blue notebooks. There was no separate search tool.

## Student evidence

- [ ] Review the [complete step checklist](README.md#submission-checklist), repeat the tests and write down what actually happened.
- [ ] Screenshots are committed in this step's folder as `claude.png` and `chatgpt.png` (add more files if you need them, and crop out anything private), showing the model choosing the right notes tool in **Claude** and **ChatGPT**

## Reflection

- What I learned:
- What was hard, and how I got past it:
- What I will learn next on my own:

## Output validation

MCP Inspector reported four warnings against the hosted server because each output allowed arbitrary fields. The review branch defines separate shapes for a list of at most 50 summaries, a full note and a deletion receipt. Running tools/list with --strict against http://127.0.0.1:4502/mcp returned all four tools without schema warnings. On 24 December 2026 the hosted list_notes output still allowed arbitrary fields. After deployment of ac9376f7-388e-406a-8165-29bcbd8cd27e, all four tools exposed closed output schemas and the data marker. A fictional note passed creation, retrieval by ID, filtered listing and deletion. Repeat the read-only [schema checks](../scripts/check-hosted.mjs) from the fork root.
