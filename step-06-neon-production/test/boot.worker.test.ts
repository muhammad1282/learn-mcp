import { it, expect, beforeAll } from "vitest";
import { exports, env } from "cloudflare:workers";
import schema from "../db/auth.sql?raw";
import directory from "../db/directory.sql?raw";
beforeAll(async () => {
  await env.AUTH_DB.exec(
    (schema + "\n" + directory)
      .split(";")
      .map((s) => s.trim().replace(/\s+/g, " "))
      .filter(Boolean)
      .join(";\n") + ";",
  );
});
it("challenges anonymous connections", async () => {
  const res = await exports.default.fetch("http://localhost:8787/mcp");
  expect(res.status).toBe(401);
  expect(res.headers.get("www-authenticate")).toContain("resource_metadata");
  expect(
    (await exports.default.fetch("http://localhost:8787/tools")).status,
  ).toBe(401);
});
it("exposes a local health probe", async () => {
  const r = await exports.default.fetch("http://localhost:8787/health");
  expect(await r.json()).toMatchObject({ step: 6 });
});
it("round trips a KV value", async () => {
  await env.CACHE.put("test", "yes");
  expect(await env.CACHE.get("test")).toBe("yes");
});
