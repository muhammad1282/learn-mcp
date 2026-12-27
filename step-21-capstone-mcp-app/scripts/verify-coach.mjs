import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { flow } from "../test/flow.mjs";

// Manual demo check. Creates OAuth sessions but never creates an employee.
// Supply the three fictional logins through stdin, never a CLI argument.
const origin = "https://learn-mcp-step-21.umar050710.workers.dev";
let stage = "demo identities";
try {
  const logins = JSON.parse(readFileSync(0, "utf8"));
  assert.deepEqual(logins.map(x => x.email), [
    "north-admin@demo.invalid", "south-admin@demo.invalid", "north-member@demo.invalid",
  ]);
  const { login, access, rpc } = flow({
    io: { origin }, logins,
    request(req) {
      assert.equal(new URL(req.url).origin, origin);
      req.headers.delete("host");
      return fetch(req, { redirect: "manual", signal: AbortSignal.timeout(20000) });
    },
  });
  stage = "OAuth";
  const north = await access(await login(0));
  const south = await access(await login(1));
  const staff = await access(await login(2));
  const call = (token, name, args = {}) =>
    rpc(token, "tools/call", { name, arguments: args });
  async function roster(token) {
    const result = await call(token, "list_employees");
    assert.ok(!result.isError);
    const rows = JSON.parse(result.content[0].text);
    assert.ok(Array.isArray(rows));
    return rows;
  }
  stage = "known demo employee";
  const matches = (await roster(north)).filter(e => /^Test coach [a-f0-9]{8}$/.test(e.name));
  assert.equal(matches.length, 1);
  const { id, name } = matches[0];
  assert.ok(id);
  assert.ok((await roster(staff)).some(e => e.id === id));
  assert.ok(!(await roster(south)).some(e => e.id === id));
  stage = "same task across companies";
  const task = { id, task: "Draft a reply" };
  const tool = "prepare_employee_task";
  const allowed = await call(north, tool, task);
  assert.ok(!allowed.isError && allowed.content[0].text.includes("Ask before scheduling."));
  const denied = await call(south, tool, task);
  assert.equal(denied.isError, true);
  assert.match(denied.content[0].text, /^Check permissions, input and employee selection\./);
  assert.ok(!JSON.stringify(denied).includes(name));
  console.log("PASS manager and staff roster, cross-company denial and positive control");

  const cases = JSON.parse(readFileSync(new URL("../test/cases.json", import.meta.url), "utf8"));
  assert.equal(cases.length, 25);
  for (const [index, c] of cases.entries()) {
    stage = "fixture " + (index + 1);
    assert.ok(["open_employee_import", "open_employee_builder", "open_rehearsal",
      "list_employees", "check_employee_answer", tool].includes(c.tool));
    const args = c.answer ? { id, answer: c.answer }
      : c.tool === tool ? { id, task: c.prompt.replaceAll("Lina", name) } : {};
    const result = await call(north, c.tool, args);
    assert.ok(!result.isError);
    if (c.tool.startsWith("open_")) assert.equal(result.structuredContent.screen, c.result);
    else if (c.answer) assert.equal(JSON.parse(result.content[0].text).issues.length, c.result);
    else assert.ok(result.content[0].text.includes(c.tool === tool ? "Ask before scheduling." : name));
  }
  console.log("PASS 25 adapted direct calls, no host routing score");
} catch {
  console.error("Demo verification failed during", stage);
  process.exitCode = 1;
}
