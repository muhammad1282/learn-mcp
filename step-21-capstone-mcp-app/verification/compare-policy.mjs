import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const read = path => readFileSync(new URL(path, import.meta.url), "utf8");
const cases = JSON.parse(read("../test/cases.json"));
const results = read("../eval/protocol.md").split(/\r?\n/);
const replies = cases.filter(c => c.tool === "check_employee_answer");
assert.equal(replies.length, 5);
for (const c of replies) {
  const id = cases.indexOf(c) + 1;
  // Derive the count from the fictional booking policy without calling the app.
  const issues = [];
  if (!/time zone/i.test(c.answer)) issues.push("missing time zone");
  if (/confirmed/i.test(c.answer)) issues.push("forbidden confirmation");
  const rows = results.filter(line => line.startsWith("| " + id + " |"));
  assert.equal(rows.length, 1);
  const [, , tool, expected, observed, status] = rows[0].split("|").map(x => x.trim());
  assert.equal(tool, c.tool);
  assert.equal(c.result, issues.length);
  assert.equal(expected, String(issues.length));
  assert.equal(observed, expected);
  assert.equal(status, "Pass");
  console.log(id, issues.join(", ") || "no phrase issues");
}
