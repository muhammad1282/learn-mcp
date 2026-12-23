import { test } from "node:test";
import assert from "node:assert/strict";
import { checkEndpoints } from "../scripts/smoke.mjs";
const origin = "https://staging.example";
const valid = () => [
  Response.json({ service: "rehearsal" }),
  new Response(null, {status:401, headers:{"www-authenticate":
    'Bearer resource_metadata="' + origin + '/.well-known/oauth-protected-resource/mcp"'}}),
  Response.json({resource:origin+"/mcp"}),
];
test("retries a new route but refuses an open endpoint and wrong audience", async () => {
  const run = (queue) => checkEndpoints(origin, async () => queue.shift(), async () => {});
  await run([new Response(null,{status:404}), ...valid()]);
  const open = valid();
  open[1] = new Response("public");
  await assert.rejects(run(open), /challenge/);
  const wrong = valid();
  wrong[2] = Response.json({resource:"https://other.example/mcp"});
  await assert.rejects(run(wrong), /discovery/);
  await assert.rejects(run(Array.from({length:4},()=>new Response(null,{status:503}))), /503/);
});
