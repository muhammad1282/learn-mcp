import { it, expect, beforeAll } from "vitest";
import { hashPassword } from "better-auth/crypto";
import authSql from "../db/auth.sql?raw";
import { env, exports } from "cloudflare:workers";
beforeAll(async () => {
  await env.AUTH_DB.exec(
    authSql
      .split(";")
      .map((s) => s.trim().replace(/\s+/g, " "))
      .filter(Boolean)
      .join(";\n") + ";",
  );
});
it("enforces the per-minute limit per account", async () => {
  const a = exports.PracticeLimit.getByName("north/test");
  const b = exports.PracticeLimit.getByName("south/test");
  for (let n = 0; n < 60; n++) expect(await a.take()).toBe(true);
  expect(await a.take()).toBe(false);
  expect(await b.take()).toBe(true);
});
it("rejects unknown paths and challenges anonymous MCP calls", async () => {
  const res = await exports.default.fetch(
    "http://localhost:8787/api/private",
  );
  expect(res.status).toBe(404);
  const r = await exports.default.fetch("http://localhost:8787/mcp");
  expect(r.status).toBe(401);
  expect(r.headers.get("www-authenticate")).toContain("resource_metadata");
});
it("applies the generated sign-in schema to D1 and advertises the right resource", async () => {
  const res = await exports.default.fetch(
    "http://localhost:8787/.well-known/oauth-protected-resource/mcp",
  );
  expect(res.status).toBe(200);
  expect((await res.json<{ resource: string }>()).resource).toBe(
    "http://localhost:8787/mcp",
  );
  const rows = await env.AUTH_DB.prepare(
    "SELECT COUNT(*) AS n FROM member",
  ).first<{ n: number }>();
  expect(rows?.n).toBe(0);
});
it("signs in with a D1 staff credential and keeps private APIs closed", async () => {
  const email = "staff@demo.invalid",
    password = crypto.randomUUID(),
    now = new Date().toISOString();
  await env.AUTH_DB.prepare(
    "INSERT INTO user(id,email,emailVerified,name,createdAt,updatedAt) VALUES('staff',?,1,'Manager',?,?)",
  )
    .bind(email, now, now)
    .run();
  await env.AUTH_DB.prepare(
    "INSERT INTO account(id,accountId,userId,providerId,password,createdAt,updatedAt) VALUES('staff','staff','staff','credential',?,?,?)",
  )
    .bind(await hashPassword(password), now, now)
    .run();
  const origin = "http://localhost:8787";
  const login = await exports.default.fetch(
    origin + "/api/auth/sign-in/email",
    {
      method: "POST",
      headers: { origin, "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    },
  );
  expect(login.status).toBe(200);
  const cookie = login.headers
    .getSetCookie()
    .map((v) => v.split(";")[0])
    .join("; ");
  const res = await exports.default.fetch(origin + "/api/private", {
    headers: { cookie },
  });
  expect(res.status).toBe(404);
});

