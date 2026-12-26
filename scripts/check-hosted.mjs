// Read-only checks of this fork's public endpoints. Never send login data.
import assert from "node:assert/strict";

for (const step of ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12", "13", "14", "15", "21-staging", "21"]) {
  const origin = "https://learn-mcp-step-" + step + ".umar050710.workers.dev";
  async function rpc(method, params = {}) {
    const res = await fetch(origin + "/mcp", {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(20000),
      headers: {
        accept: "application/json, text/event-stream",
        "content-type": "application/json",
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
    });
    if (["04", "05", "06", "07", "08", "09", "10", "11", "12", "13", "14", "15"].includes(step) || step === "21-staging" || step === "21") {
      assert.equal(res.status, 401, "Anonymous request must be denied");
      const challenge = res.headers.get("www-authenticate") ?? "";
      assert.match(challenge, /Bearer/i);
      if (["04", "05", "06", "07", "08", "09", "10", "11", "12", "13", "14", "15"].includes(step)) {
        const scopes = challenge.match(/\bscope="([^"]+)"/i)?.[1].split(/\s+/) ?? [];
        for (const required of (step === "05" ? ["sales:read"] : ["sales:read", "sales:write"])) {
          assert.ok(scopes.includes(required), "Missing advertised scope " + required);
        }
      }
      await res.body?.cancel();
      for (const [client_id, redirect_uri] of [
        [
          "https://claude.ai/oauth/mcp-oauth-client-metadata",
          "https://claude.ai/api/mcp/auth_callback",
        ],
        [
          "https://chatgpt.com/oauth/client.json",
          "https://chatgpt.com/connector_platform_oauth_redirect",
        ],
      ]) {
        const query = new URLSearchParams({
          client_id,
          redirect_uri,
          response_type: "code",
          scope:
            ["04", "05", "06", "07", "08", "09", "10", "11", "12", "13", "14", "15"].includes(step)
              ? (step === "05" ? "openid offline_access sales:read" : "openid offline_access sales:read sales:write")
              : "openid offline_access rehearsal",
          resource: origin + "/mcp",
          state: crypto.randomUUID(),
          code_challenge: "a".repeat(43),
          code_challenge_method: "S256",
        });
        const start = await fetch(
          origin + "/api/auth/oauth2/authorize?" + query,
          {
            headers: { accept: "text/html" },
            redirect: "manual",
            signal: AbortSignal.timeout(20000),
          },
        );
        let location = start.headers.get("location");
        if (start.status === 200) {
          const data = await start.json();
          assert.equal(data.redirect, true);
          location = data.url;
        } else {
          assert.ok([302, 303, 307].includes(start.status), new URL(client_id).hostname + " authorization returned HTTP " + start.status);
          await start.body?.cancel();
        }
        assert.equal(typeof location, "string");
        const dest = new URL(location, origin);
        assert.equal(dest.origin, origin);
        assert.equal(dest.pathname, "/login");
      }
      return;
    }
    assert.equal(res.status, 200);
    const body = await res.text();
    const record = body.split(/\r?\n/).find((line) => line.startsWith("data:"));
    const response = JSON.parse(record ? record.slice(5) : body);
    assert.equal(response.id, 1);
    assert.ok(response.result && !response.error, method);
    return response.result;
  }
  try {
    const list = await rpc("tools/list");
    if (!list) {
      console.log(
        step,
        "PASS anonymous denial and both client login redirects",
      );
      continue;
    }
    const names = list.tools.map((t) => t.name).sort();
    if (step === "01") {
      assert.deepEqual(names, ["get_time", "greet"]);
      const call = (name, args) => rpc("tools/call", { name, arguments: args });
      const hello = await call("greet", { name: "  Alex  " });
      assert.equal(
        hello.structuredContent.greeting,
        "Hello, Alex! Welcome to Stockroom.",
      );
      const time = await call("get_time", { timezone: "Asia/Karachi" });
      assert.equal(time.structuredContent.timezone, "Asia/Karachi");
      assert.ok(
        Math.abs(Date.now() - Date.parse(time.structuredContent.utc)) < 60000,
      );
      assert.equal(
        (await call("get_time", { timezone: "Invalid/Test" })).isError,
        true,
      );
    } else {
      assert.deepEqual(names, [
        "create_note",
        "delete_note",
        "get_note",
        "list_notes",
      ]);
      for (const tool of list.tools) {
        assert.equal(
          tool.outputSchema?.additionalProperties,
          false,
          tool.name + " output is open",
        );
        assert.ok(
          tool.outputSchema.properties?.untrustedData,
          tool.name + " lacks data marker",
        );
      }
      if (step === "03") {
        assert.ok(
          (await rpc("prompts/list")).prompts.some(
            (p) => p.name === "summarize_notes",
          ),
        );
      }
    }
    console.log(step, "PASS", names.join(", "));
  } catch (error) {
    console.error(step, "FAIL", error.message.slice(0, 160));
    process.exitCode = 1;
  }
}
