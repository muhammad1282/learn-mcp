https://learn-mcp-step-17.umar050710.workers.dev/mcp

Route: FDE Hackathon
Hours: in class ___ · at home ___ · total ___

# Step 17 · Tests and logs

This is a technical draft for the student to review. Rewrite the explanation in your own words and record your own results before submitting.

The offline check validates cases against the tool catalog. It cannot score the model. The zero-cost route uses a complete manual pass because this build is local and has no paid API budget. A deliberate in-memory driver import produced “database driver | src/sales.ts:1” and exit 1. The clean scanner passed. CI evidence remains pending.

## Run locally

From the fork root, run `node stockroom.mjs start 17` and open [the local console](http://127.0.0.1:4517/). The MCP path is `/mcp`. Stop with Ctrl+C. Run `node stockroom.mjs test 17` to exercise the local suite. All records reset at restart. Use Alex and choose Cedar first.

Run the architecture check and 30 practice cases. Record first and final client results in evals/ and inspect one tool trace.

## Local checks on 23 December 2026

The Worker build and five emulator tests passed. The local integration suite exercised 34 tools, checked 18 tenant tables, rejected attempts to supply the user or company, and ran 12 deterministic retrieval cases. From this step folder, run `node scripts/check-architecture.mjs`. The deliberate driver-import control, `node scripts/check-architecture.mjs --negative-control`, exited 1 and printed `database driver | src/sales.ts:1`. It injects the sample in memory and leaves the source unchanged.

The 30 cases passed the local tool, argument and view checks in `node scripts/evals.mjs`. This measures fixture consistency. Record the first and final choices in [the host worksheet](evals/choices-manual.csv) after running the prompts in Claude and ChatGPT. No paid model calls were made here.

## Hosted API checks

The live endpoint rejected anonymous calls and returned login redirects for the Claude and ChatGPT client IDs. Login tables use the s17_ prefix on a shared D1 binding. Prefixes separate names only. An independent MCP client checked the member and admin permissions, separate company order lists, pagination, handbook search, workspace resource, order form and draft read.

## [ChatGPT test](chatgpt.png)

The client called find_products with query P1 and received Pocket notebook. The response exposed no server trace ID. The offline check covered 30 local fixtures. A model evaluation, server trace and passing CI evidence remain outstanding.

## Student evidence

- [ ] Review the [complete step checklist](README.md#submission-checklist), repeat the tests and write down what actually happened.
- [ ] Screenshots are committed in this step's folder as `claude.png` and `chatgpt.png` (add more files if you need them, and crop out anything private), showing passing CI, your eval results, and a trace of a tool call from **Claude** or **ChatGPT**
- [ ] Tests pass in CI, and evals/ has results from the automated run and from the manual pass in both clients. If you have no Claude API credits, a complete manual pass replaces the automated run: all 30 prompts in both claude.ai (or Claude Desktop) and ChatGPT, with first-pass and final results in `evals/`, the `npm run evals` script still written, and the reason in `NOTES.md` (as in [The Quratulain Zero-Cost AI Workflow](../docs/quratulain-zero-cost-ai-workflow.md))
- [ ] `ARCHITECTURE.md` lists the server's boundaries, the architecture check runs in CI, and `NOTES.md` shows the failure it printed for your deliberate driver import

See [verification results and outstanding evidence](VERIFICATION.md).

## Reflection

- What I learned:
- What was hard, and how I got past it:
- What I will learn next on my own:
