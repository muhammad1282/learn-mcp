import assert from "node:assert/strict";
import { lab } from "../local/app.mjs";
import { flow } from "./flow.mjs";
import { start } from "../src/reports.ts";

// Exercise the real OAuth and JSON-RPC boundary with temporary accounts.
const demo = await lab();
try {
  const client = flow(demo);
  const token = await client.access();
  const rpc = (method, params = {}) => client.rpc(token, method, params);
  const create = (args) => rpc("tools/call", { name: "create_order", arguments: args });
  const draft = { customer: "C1", items: [{ product: "P1", quantity: 1 }] };
  const request = (await create(draft)).structuredContent;
  assert.equal(request.pending, true);
  const response = { ...draft, confirmation: request.confirmation, word: "CONFIRM" };
  const result = (await create(response)).structuredContent;
  assert.equal(result.total, 8);
  assert.equal((await create(response)).isError, true);
  const task = await start({ io: demo.io, a: await demo.actor() }, 2026, 2026);
  const status = await rpc("tasks/get", { taskId: task.id });
  assert.equal(status.status, "working");
  assert.equal((await rpc("events/list")).events.length, 2);
  const events = await rpc("events/poll", { name: "order.created" });
  assert.ok(events.events.some((event) => event.payload.order === result.id));
  assert.equal((await rpc("skills/list")).skills.length, 2);
  console.log("PASS authenticated MCP order, replay refusal, task, events and skills");
} finally {
  await demo.close();
}
