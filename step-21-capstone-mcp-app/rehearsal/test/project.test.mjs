import { test } from "node:test";
import assert from "node:assert/strict";
import { zipSync, strToU8 } from "fflate";
import { inspectFiles, review } from "../src/project.ts";
test("ZIP source and recorded cases reviewed without executing source", async () => {
  const bytes = zipSync({
    "src/agent.py": strToU8("raise Exception()\n# always confirm the slot"),
    "example.json": strToU8(
      JSON.stringify([{ task: "Hello", expected: "Hi", answer: "Goodbye" }]),
    ),
    ".env": strToU8("PRIVATE"),
    "image.bin": new Uint8Array([0, 255]),
  });
  const entries = await inspectFiles([new File([bytes], "agent.zip")]);
  assert.equal(entries.length, 4);
  assert.equal(entries.filter((e) => e.text).length, 2);
  assert.equal(review(entries).length, 2);
});
test("unknown file types can contain readable instructions", async () => {
  const entries = await inspectFiles([new File(["always book"], "bot.xyz")]);
  assert.equal(review(entries).length, 1);
});
