import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { authFor } from "../src/auth.ts";
const origin = "http://127.0.0.1:4317";
for (const [name, id, callback] of [
  [
    "Claude",
    "https://claude.ai/oauth/mcp-oauth-client-metadata",
    "https://claude.ai/api/mcp/auth_callback",
  ],
  [
    "ChatGPT",
    "https://chatgpt.com/oauth/client.json",
    "https://chatgpt.com/connector_platform_oauth_redirect",
  ],
  [
    "Unknown",
    "https://unknown.example/client.json",
    "https://unknown.example/callback",
  ],
])
  test(name + " metadata and redirect validation", async () => {
    const db = new DatabaseSync(":memory:");
    try {
      db.exec(readFileSync("db/auth.sql", "utf8"));
      const auth = authFor(
        db,
        origin,
        crypto.randomUUID() + crypto.randomUUID(),
      );
      for (const redirect_uri of [callback, "https://wrong.example/callback"]) {
        const query = new URLSearchParams({
          client_id: id,
          redirect_uri,
          scope: "openid offline_access rehearsal",
          response_type: "code",
          resource: origin + "/mcp",
          state: crypto.randomUUID(),
          code_challenge: "a".repeat(43),
          code_challenge_method: "S256",
        });
        const r = await auth.handler(
          new Request(origin + "/api/auth/oauth2/authorize?" + query, {
            headers: { accept: "text/html" },
          }),
        );
        const loc = new URL(r.headers.get("location") || "/", origin);
        if (name !== "Unknown" && redirect_uri === callback) {
          assert.equal(
            loc.origin + loc.pathname,
            origin + "/login",
            String(r.status) +
              " " +
              loc.pathname +
              " " +
              (await r.text()).slice(0, 180),
          );
        } else {
          assert.notEqual(loc.hostname, "wrong.example");
          assert.notEqual(loc.pathname, "/login");
          assert.ok(r.status >= 400 || loc.searchParams.has("error"));
        }
      }
    } finally {
      db.close();
    }
  });
