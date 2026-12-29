import { tenantKey } from "../src/tenant.ts";
import { it, expect, beforeAll } from "vitest";
import { exports, env } from "cloudflare:workers";
import schema from "../db/auth.sql?raw";
import directory from "../db/directory.sql?raw";
beforeAll(async () => {
  if (!env.AUTH_DB)
    throw Error("The local Worker test requires the emulator database.");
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
  expect(await r.json()).toMatchObject({ step: 18 });
});
it("round trips a KV value", async () => {
  await env.CACHE.put("test", "yes");
  expect(await env.CACHE.get("test")).toBe("yes");
});
it("serializes concurrent costs per actor", async () => {
  const s = exports.UserState.getByName("cedar:test");
  const actions = await Promise.all(
    Array.from({ length: 21 }, () => s.consume(20, 1, "A")),
  );
  expect(actions.filter((x) => x.ok)).toHaveLength(20);
  expect(
    await exports.UserState.getByName("river:test").consume(20, 1, "A"),
  ).toEqual({ ok: true, used: 1 });
});

it("maintains cross-tenant KV isolation even with separator-like data", async () => {
  const left = tenantKey({ orgId: "cedar:staff" }, "profile", "A");
  const right = tenantKey({ orgId: "cedar" }, "staff:profile", "A");
  const third = tenantKey({ orgId: "river" }, "profile", "A");
  await env.CACHE.put(left, "private");
  expect(await env.CACHE.get(right)).toBeNull();
  expect(await env.CACHE.get(third)).toBeNull();
  expect(await env.CACHE.get(left)).toBe("private");
});
import { scopedSQL } from "../src/scoped-login.ts";
it("isolates login tables while preserving OAuth signing key columns", () => {
  expect(
    scopedSQL(
      'select "oauthClient"."jwks" from "oauthClient" where "clientId" = ?',
    ),
  ).toBe(
    'select "s18_oauthClient"."jwks" from "s18_oauthClient" where "clientId" = ?',
  );
  expect(scopedSQL('insert into "jwks" ("id") values (?)')).toBe(
    'insert into "s18_jwks" ("id") values (?)',
  );
  expect(scopedSQL("SELECT tier FROM tenants WHERE org_id=?")).toBe(
    "SELECT tier FROM s18_tenants WHERE org_id=?",
  );
});
