https://learn-mcp-step-03.umar050710.workers.dev/mcp

Route: FDE Hackathon
Hours: in class ___ · at home ___ · total ___

# Step 03 · Resources and prompts

This is a technical draft for the student to review. Rewrite the explanation in your own words and record your own results before submitting.

A tool changes or searches state. A resource lets the user attach a specific note body. A prompt describes how to summarize those notes without executing any write. In local tests, resources/read and prompts/get exercise the protocol. The browser tool explorer covers tool calls.

## Run locally

From the fork root, run `node stockroom.mjs start 3` and open [the local console](http://127.0.0.1:4503/). The MCP path is `/mcp`. Stop with Ctrl+C. Run `node stockroom.mjs test 3` to exercise the local suite. All records reset at restart. This early example uses a shared practice account.

Save a sales note. In the client attach its note:// resource and run summarize_notes with the sales tag.

## Live MCP test on 23 December 2026

A direct client discovered four tools, created a fictional follow-up, read it by ID, found it in the filtered list and deleted it. The resource list and `note://` read returned the saved note. The first prompt request returned HTTP 404. Separate prompt calls with no filter, general and follow-up succeeded, then a second full run passed including `summarize_notes`. [ChatGPT](chatgpt.png) created Box check 31K. This client session reported that native note resources and summarize_notes were unavailable. It used get_note and summarized the follow-up manually. MCP Inspector separately retrieved [the same resource](inspector-resource.json) and [the follow-up prompt](inspector-prompt.json). The note was deleted after verifying its title and body. Claude evidence is pending.

Only use fictional data. Visitors share the public practice namespace. Any visitor can read or delete notes. The hosted Worker sets a 24-hour expiry on writes. Later steps add private accounts.

## Run the deployed version

Connect using the URL above. To repeat deployment, use `npm ci` here. Set `KV_ID` for this step alone and `APP_ORIGIN` to the HTTPS origin without `/mcp`. Run `npm run deploy` after checking the target.

## Hosted follow-up · 24 December 2026

The published list_notes schema initially allowed arbitrary fields. Version 68acd1b2-377f-44e6-9d67-695f8edb5e40 closed the outputs of all four note tools. A fresh fictional note appeared in the filtered list and the resource list. Reading its URI returned the original body. The summarize_notes prompt returned messages and the temporary note was deleted.

## [Claude Desktop test](claude.png)

Claude attached summarize_notes with the general tag. It correctly returned the blue-box decision and Friday stock check. Claude used get_note for retrieval. The screenshot demonstrates the prompt and fallback. See the separate [Inspector resource result](inspector-resource.json) for the protocol read.

## Student evidence

- [ ] Review the [complete step checklist](README.md#submission-checklist), repeat the tests and write down what actually happened.
- [ ] Screenshots are committed in this step's folder as `claude.png` and `chatgpt.png` (add more files if you need them, and crop out anything private), showing a note attached as a resource and a prompt being run in **Claude** and **ChatGPT** (or the MCP Inspector)

## Reflection

- What I learned:
- What was hard, and how I got past it:
- What I will learn next on my own:
