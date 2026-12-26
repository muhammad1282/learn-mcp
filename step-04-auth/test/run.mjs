import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { lab } from "../local/app.mjs";
import { flow } from "./flow.mjs";
const step = 4;
let l;
async function run() {
  l = await lab();
  const a = await l.actor(),
    f = flow(l);
  const invoke = (name, args = {}, user = a) => l.call(user, name, args);
  async function ok(name, args = {}, user = a) {
    let r = await invoke(name, args, user);
    if (r.structuredContent?.pending) {
      const { confirmation, expected } = r.structuredContent;
      r = await invoke(name, { ...args, confirmation, word: expected }, user);
    }
    assert.ok(r.structuredContent, name + " " + r.content[0].text);
    return r.structuredContent;
  }
  const denied = async (...args) =>
    assert.equal(
      (await invoke(...args)).isError,
      true,
      args[0] + " should fail",
    );
  assert.equal((await f.req("/health")).status, 200);
  assert.equal((await f.req("/call", { method: "POST" })).status, 403);
  let token = "",
    cookie = "";
  const challenge = await f.req("/mcp");
  assert.equal(challenge.status, 401);
  assert.match(challenge.headers.get("www-authenticate") ?? "", /scope="sales:read sales:write"/);
  assert.equal((await f.req("/tools")).status, 401);
  cookie = await f.login(0);
  assert.equal(
    (await f.post("/company", { id: "summit" }, cookie)).status,
    403,
  );
  assert.equal((await f.post("/company", { id: "cedar" }, cookie)).status, 200);
  token = await f.access();
  const staff = await l.actor("cedar", "sam");
  await denied("list_company_members", {}, staff);
  assert.equal((await ok("list_company_members")).members.length, 2);
  const all = await f.rpc(token, "tools/list");
  assert.ok(all.tools.length >= 4);
  const scopesFor = name => all.tools.find(t => t.name === name)._meta.securitySchemes[0].scopes;
  assert.deepEqual(scopesFor("list_notes"), ["sales:read"]);
  assert.deepEqual(scopesFor("create_note"), ["sales:read", "sales:write"]);
  const reader = await f.access(undefined, "sales:read");
  const deniedWrite = await f.rpc(reader, "tools/call", {
    name: "create_note", arguments: { title: "Denied", body: "Must never be saved" },
  });
  assert.equal(deniedWrite.isError, true);
  assert.match(deniedWrite._meta["mcp/www_authenticate"][0], /insufficient_scope.*sales:read sales:write/);
  for (const tool of all.tools) {
    assert.equal(tool.outputSchema.additionalProperties, false, tool.name);
    assert.ok(tool.outputSchema.required.includes("untrustedData"), tool.name);
  }
  const noteList = all.tools.find((t) => t.name === "list_notes").outputSchema
    .properties.notes;
  assert.equal(noteList.maxItems, 50);
  assert.deepEqual(Object.keys(noteList.items.properties).sort(), [
    "id",
    "tag",
    "title",
  ]);
  const call = async (name, args = {}) =>
    f.rpc(token, "tools/call", { name, arguments: args });
  assert.equal((await f.req("/", { headers: { cookie } })).status, 200);
  const http = await f.post(
    "/call",
    { name: all.tools[0].name, args: {} },
    cookie,
  );
  assert.equal(http.status, 200);
  const saved = await ok("create_note", {
    title: "Restock",
    body: "Check paper.",
  });
  await denied("create_note", { title: "", body: "Bad" });
  assert.equal(
    (await call("get_note", { id: saved.id })).structuredContent.body,
    "Check paper.",
  );
  assert.equal(
    (await f.rpc(token, "resources/read", { uri: "note://" + saved.id }))
      .contents[0].text,
    "Check paper.",
  );
  assert.ok(
    (
      await f.rpc(token, "prompts/get", {
        name: "summarize_notes",
        arguments: {},
      })
    ).messages.length,
  );
  await ok("delete_note", { id: saved.id });
  await denied("get_note", { id: saved.id });
  l.sqlite.prepare("DELETE FROM member WHERE id='cedar-alex'").run();
  const old = await f.req("/mcp", {
    headers: { authorization: "Bearer " + token },
  });
  assert.equal(old.status, 403);
  console.log(
    "PASS step 04 · " + all.tools.length + " tools · local simulation",
  );
}
try {
  await run();
} catch (e) {
  console.error(
    e.message,
    e.stack
      ?.split("\n")
      .filter((l) => l.includes("test/") || l.includes("src/"))
      .slice(-4),
  );
  process.exitCode = 1;
} finally {
  await l?.close();
}
