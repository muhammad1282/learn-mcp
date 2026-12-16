// Deliberate opt-in only. Never invoked by build, test, or local preview.
import { spawnSync } from "node:child_process";
import { writeFileSync, rmSync, mkdtempSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
const {
  REHEARSAL_STAGE: stage,
  APP_ORIGIN: origin,
  AUTH_DB_ID: d1,
  HYPERDRIVE_ID: drive,
  AUTH_SECRET: secret,
} = process.env;
const name =
  stage === "production" ? "learn-mcp-step-21" : "learn-mcp-step-21-staging";
if (
  !["staging", "production"].includes(stage) ||
  !origin?.startsWith("https://") ||
  new URL(origin).origin !== origin ||
  !d1 ||
  !drive ||
  !secret ||
  secret.length < 32 ||
  !process.env.CLOUDFLARE_API_TOKEN ||
  !process.env.CLOUDFLARE_ACCOUNT_ID
)
  throw Error("Missing deployment settings. See DEPLOY.md.");
if (new URL(origin).hostname.split(".")[0] !== name)
  throw Error("Choose the correct workers.dev hostname for this environment.");
const path = mkdtempSync(join(tmpdir(), "rehearsal-"));
const file = join(path, "secrets.json");
try {
  writeFileSync(file, JSON.stringify({ AUTH_SECRET: secret }), {
    mode: 0o600,
    flag: "wx",
  });
  const run = spawnSync(
    process.execPath,
    ["node_modules/cf/bin/cf", "deploy", "--secrets-file", file],
    { stdio: "inherit" },
  );
  if (run.status !== 0) throw Error("Worker deployment failed.");
} finally {
  rmSync(file, { force: true });
}
const res = await fetch(origin + "/health");
if (!res.ok || (await res.json()).service !== "rehearsal")
  throw Error("Health check failed. Follow DEPLOY.md.");
const gate = await fetch(origin + "/mcp");
if (
  gate.status !== 401 ||
  !gate.headers.get("www-authenticate")?.includes("resource_metadata")
)
  throw Error("Expected the OAuth challenge. Follow DEPLOY.md.");

