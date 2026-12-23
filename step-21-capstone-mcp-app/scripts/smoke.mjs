import { setTimeout as wait } from "node:timers/promises";
import { pathToFileURL } from "node:url";

export async function checkEndpoints(origin, request = fetch, pause = wait) {
  if (new URL(origin).origin !== origin || !origin.startsWith("https://"))
    throw Error("Expected an exact HTTPS origin");
  const get = async (path) => {
    for (const delay of [0, 2000, 4000, 8000]) {
      if (delay) await pause(delay);
      const response = await request(origin + path, {
        redirect: "error",
        signal: AbortSignal.timeout(15000),
      });
      // A new workers.dev route can briefly return an edge error.
      if (![404, 502, 503, 504].includes(response.status) || delay === 8000)
        return response;
      await response.body?.cancel();
    }
  };
  const health = await get("/health");
  if (!health.ok || (await health.json()).service !== "rehearsal")
    throw Error("Health failed, HTTP " + health.status);
  const metadataPath = "/.well-known/oauth-protected-resource/mcp";
  const gate = await get("/mcp");
  if (gate.status !== 401 || !gate.headers.get("www-authenticate")?.includes(
    'resource_metadata="' + origin + metadataPath + '"'))
    throw Error("Expected an OAuth challenge for this Worker.");
  const metadata = await get(metadataPath);
  if (!metadata.ok || (await metadata.json()).resource !== origin + "/mcp")
    throw Error("OAuth discovery does not match the deployed MCP URL.");
  console.info("Health, anonymous challenge and OAuth resource metadata verified.");
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await checkEndpoints(process.env.APP_ORIGIN);
