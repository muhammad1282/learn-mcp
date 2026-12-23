import assert from "node:assert/strict";
const site = process.env.APP_ORIGIN;
assert.ok(site?.startsWith("https://") && new URL(site).origin === site);
const probe = async (path) =>
  fetch(site + path, { redirect: "error", signal: AbortSignal.timeout(10000) });
const health = await probe("/health");
assert.equal(health.status, 200);
assert.equal((await health.json()).step, 18);
const anon = await probe("/mcp");
assert.equal(anon.status, 401);
assert.match(anon.headers.get("www-authenticate") ?? "", /resource_metadata/);
console.log("Basic endpoint and authentication challenge passed");
