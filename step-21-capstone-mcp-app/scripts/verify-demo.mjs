import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { flow } from "../test/flow.mjs";
import { checkEndpoints } from "./smoke.mjs";

// Explicit manual check only. Creates a demo session and OAuth client.
const origin = "https://learn-mcp-step-21.umar050710.workers.dev";
let stage = "public endpoints";
try {
  await checkEndpoints(origin);
  stage = "fictional administrator login";
  const demo = JSON.parse(readFileSync(0, "utf8"));
  assert.equal(demo.email, "north-admin@demo.invalid");
  const { login, access, rpc } = flow({
    io: { origin },
    logins: [demo],
    request(req) {
      assert.equal(new URL(req.url).origin, origin);
      req.headers.delete("host");
      return fetch(req, { redirect: "manual", signal: AbortSignal.timeout(20000) });
    },
  });
  const token = await access(await login(0));
  const run = (method, params = {}) => rpc(token, method, params);
  stage = "tool discovery";
  const names = (await run("tools/list")).tools.map(t => t.name);
  for (const name of ["list_employees", "workspace_action", "prepare_employee_task", "check_employee_answer"])
    assert.ok(names.includes(name));
  for (const [name, screen] of [
    ["open_employee_import", "import"],
    ["open_employee_builder", "build"],
    ["open_rehearsal", "team"],
  ]) {
    stage = name;
    assert.ok(names.includes(name));
    const result = await run("tools/call", { name, arguments: {} });
    assert.equal(result.structuredContent.screen, screen);
    console.log("PASS", name, screen);
  }
  stage = "workspace HTML";
  const read = async uri => (await run("resources/read", { uri })).contents[0].text;
  const html = await read("ui://rehearsal/workspace.html");
  assert.match(html, /<script\b/i);
  assert.match(html, /Rehearsal/i);
  console.log("PASS workspace HTML", Buffer.byteLength(html), "bytes");
  stage = "review checklist";
  assert.match(await read("rehearsal://review/checklist"), /approval/);
  stage = "review prompt";
  assert.equal((await run("prompts/get", { name: "review_employee" })).messages[0].role, "user");
  console.log("PASS checklist and review prompt");
} catch {
  console.error("Production check failed during", stage);
  process.exitCode = 1;
}
