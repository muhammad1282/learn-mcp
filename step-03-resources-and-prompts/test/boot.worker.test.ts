import { it, expect, beforeAll } from "vitest";
import { exports, env } from "cloudflare:workers";
it("exposes a local health probe", async () => {
  const r = await exports.default.fetch("http://localhost:8787/health");
  expect(await r.json()).toMatchObject({ step: 3 });
});
it("round trips a KV value", async () => {
  await env.CACHE.put("test", "yes");
  expect(await env.CACHE.get("test")).toBe("yes");
});
