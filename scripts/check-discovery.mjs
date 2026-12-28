import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";

export async function checkDiscovery(site, request = fetch) {
  assert.equal(new URL(site).protocol, "https:");
  assert.equal(new URL(site).origin, site);
  const get = path => request(site + path, { redirect: "error", signal: AbortSignal.timeout(15000) });
  async function metadata(path) {
    const response = await get(path);
    assert.equal(response.status, 200, path + " HTTP " + response.status);
    return response.json();
  }
  const response = await get("/mcp");
  await response.body?.cancel();
  assert.equal(response.status, 401, "anonymous MCP HTTP " + response.status);
  const challenge = response.headers.get("www-authenticate") ?? "";
  assert.match(challenge, /^Bearer /i);
  const path = "/.well-known/oauth-protected-resource/mcp";
  assert.equal(challenge.match(/\bresource_metadata="([^"]+)"/i)?.[1], site + path);
  const resource = await metadata(path);
  assert.equal(resource.resource, site + "/mcp");
  assert.deepEqual(resource.authorization_servers, [site + "/api/auth"]);
  const server = await metadata("/.well-known/oauth-authorization-server/api/auth");
  assert.equal(server.issuer, site + "/api/auth");
  for (const key of ["authorization_endpoint", "token_endpoint", "jwks_uri"]) {
    assert.equal(new URL(server[key]).origin, site, key);
  }
  assert.ok(server.code_challenge_methods_supported?.includes("S256"));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const steps = process.argv.slice(2);
  if (!steps.length) throw Error("Specify step numbers, e.g. 18 18-staging");
  for (const step of steps) assert.match(step, /^(0[4-9]|1\d|20)(-staging)?$/);
  while (steps.length) {
    await Promise.all(steps.splice(0, 3).map(async step => {
      try {
        await checkDiscovery("https://learn-mcp-step-" + step + ".umar050710.workers.dev");
        console.log(step, "PASS");
      } catch (error) {
        console.error(step, error.message);
        process.exitCode = 1;
      }
    }));
  }
}
