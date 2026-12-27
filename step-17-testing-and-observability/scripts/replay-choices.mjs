import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { lab } from "../local/app.mjs";

// Replay expected calls against an isolated local lab. No model or hosted writes.
const cases = JSON.parse(await readFile("evals/choices.json", "utf8"));
const demo = await lab();
let passed = 0;
try {
  const actor = await demo.actor();
  async function run(tool, args) {
    const call = input => demo.call(actor, tool, input);
    let response = await call(args);
    if (response.structuredContent?.pending) {
      const { confirmation, expected } = response.structuredContent;
      response = await call({ ...args, confirmation, word: expected });
    }
    assert.ok(!response.isError && response.structuredContent, response.content[0].text);
    return response.structuredContent;
  }
  for (const item of cases) {
    try {
      // The preceding clear exercise intentionally leaves an empty draft.
      if (item.tool === "submit_draft") {
        await run("add_to_draft", { customer: "C1", product: "P1", quantity: 3 });
      }
      const result = await run(item.tool, item.args);
      assert.equal(result.screen ?? "text", item.widget);
      console.log("PASS", item.id, item.tool, item.widget);
      passed++;
    } catch (error) {
      console.error("FAIL", item.id, item.tool, error.message);
    }
  }
} finally {
  await demo.close();
}
console.log(passed + "/" + cases.length + " local tool responses. No client or model scored.");
assert.equal(passed, cases.length);
