import test from "node:test";
import assert from "node:assert/strict";
import { checkDiscovery } from "./check-discovery.mjs";

const site = "https://example.invalid";
const path = "/.well-known/oauth-protected-resource/mcp";
function mock({ status = 401, challenge = site + path, resource = {}, server = {} } = {}) {
  return async (url, options) => {
    assert.equal(options.redirect, "error");
    assert.equal(new URL(url).origin, site);
    if (url === site + "/mcp") return new Response(null, {
      status, headers: { "www-authenticate": 'Bearer resource_metadata="' + challenge + '"' }
    });
    if (url === site + path) return Response.json({
      resource: site + "/mcp", authorization_servers: [site + "/api/auth"], ...resource
    });
    assert.equal(url, site + "/.well-known/oauth-authorization-server/api/auth");
    return Response.json({
      issuer: site + "/api/auth", authorization_endpoint: site + "/authorize",
      token_endpoint: site + "/token", jwks_uri: site + "/keys",
      code_challenge_methods_supported: ["S256"], ...server
    });
  };
}
test("consistent discovery", () => checkDiscovery(site, mock()));
for (const [name, change] of Object.entries({
  "public MCP": { status: 200 },
  "missing deployment": { status: 404 },
  "foreign metadata": { challenge: "https://other.invalid" + path },
  "wrong resource": { resource: { resource: site + "/other" } },
  "different issuer": { server: { issuer: "https://other.invalid" } },
  "foreign token endpoint": { server: { token_endpoint: "https://other.invalid/token" } },
  "missing S256": { server: { code_challenge_methods_supported: ["plain"] } }
})) test("rejects " + name, () => assert.rejects(checkDiscovery(site, mock(change))));
