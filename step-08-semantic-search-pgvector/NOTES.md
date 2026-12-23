**Live MCP URL pending.** Replace this line after checking your own deployment.

Route: FDE Hackathon
Hours: in class ___ · at home ___ · total ___
Defence video: pending

# Step 08 · Policy search

This is a technical draft for the student to review. Rewrite the explanation in your own words and record your own results before submitting.

On this tiny local data set, EXPLAIN showed a bitmap search using policy_passages_pkey followed by a distance sort. The planner did not select the HNSW index. Measure again after adding passages. The deterministic local embedder maps keywords to 1,024 coordinates. The database uses cosine distance. Ten of ten supported local examples returned the expected handbook citation at rank one, and both unsupported examples abstained at 0.60. This tests retrieval plumbing on toy data. A real model needs independent evaluation, threshold tuning, product checks and EXPLAIN on the target data.

## Run locally

From the fork root, run `node stockroom.mjs start 8` and open [the local console](http://127.0.0.1:4508/). The MCP path is `/mcp`. Stop with Ctrl+C. Run `node stockroom.mjs test 8` to exercise the local suite. All records reset at restart. Use Alex and choose Cedar first.

Ask what discount Cedar allows. Ask the same in River. Then ask about train tickets.

## Student evidence

- [ ] Review the [complete step checklist](README.md#submission-checklist), repeat the tests and write down what actually happened.
- [ ] Screenshots are committed in this step's folder as `claude.png` and `chatgpt.png` (add more files if you need them, and crop out anything private), showing a cited policy answer and an abstention in **Claude** and **ChatGPT**
- [ ] `evals/retrieval.json` runs in CI, and NOTES.md records found-in-the-top-three, abstentions and the threshold you chose
- [ ] Complete the [required defence](../SUBMITTING.md) for this checkpoint.

## Reflection

- What I learned:
- What was hard, and how I got past it:
- What I will learn next on my own:
