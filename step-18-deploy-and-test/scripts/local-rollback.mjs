import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { writeFile, unlink } from "node:fs/promises";
import { lab } from "../local/app.mjs";
import { flow } from "../test/flow.mjs";
import { search } from "../src/search.ts";

// Exercise the old and new search implementations with the same disposable
// database and private draft. No Cloudflare routing changes or hosted writes.
const previous = execFileSync("git", ["show", "49c945b:step-18-deploy-and-test/src/search.ts"]);
const temp = new URL("../src/rollback-" + crypto.randomUUID() + ".ts", import.meta.url);
await writeFile(temp, previous, { flag: "wx" });
let old;
try {
  old = (await import(temp.href)).search;
} finally {
  await unlink(temp);
}
const l = await lab();
try {
  const actor = await l.actor();
  const f = flow(l);
  const io = { ...l.io, embed: async () => l.io.embed("unrelated") };
  async function check(register, count) {
    const tools = new Map();
    register({ io, a: actor }, (name, description, schema, call) => tools.set(name, call));
    const lamp = await tools.get("find_products")({ query: "desk lamp" });
    assert.equal(lamp.rows.length, count);
    if (count) assert.equal(lamp.rows[0].product_id, "P3");
    const token = await f.access(await f.login(0), "cedar");
    const page = await f.rpc(token, "tools/call", {name: "list_orders", arguments: {limit: 2}});
    assert.equal(page.structuredContent.rows.length, 2);
    assert.equal((await f.req("/mcp")).status, 401);
  }
  async function call(name, args = {}) {
    let r = await l.call(actor, name, args);
    if (r.structuredContent?.pending) {
      const {confirmation, expected} = r.structuredContent;
      r = await l.call(actor, name, {...args, confirmation, word: expected});
    }
    assert.ok(!r.isError && r.structuredContent);
    return r.structuredContent;
  }
  const events = async () => (await call("list_recent_events")).rows;
  const before = await events();
  await check(old, 0);
  await check(search, 1);
  await call("add_to_draft", {customer:"C1", product:"P1", quantity:2});
  const draft = (await call("view_draft")).draft;
  assert.equal(draft.items.length, 1);
  await check(old, 0);
  assert.deepEqual((await call("view_draft")).draft, draft);
  await call("clear_draft");
  await check(search, 1);
  assert.deepEqual((await call("view_draft")).draft.items, []);
  assert.deepEqual(await events(), before);
  console.log("PASS local search rollback and reapply, OAuth, orders, draft recovery and unchanged events");
} finally {
  await l.close();
}
