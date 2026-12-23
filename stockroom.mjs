import { spawnSync } from "node:child_process";
import { readdirSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
const root = import.meta.dirname;
const [, , action = "start", ...selection] = process.argv;
if (!["start", "test", "check", "worker", "build", "verify"].includes(action))
  throw Error(
    "Use start, test, check, worker, build or verify, optionally followed by step numbers.",
  );
const steps = selection.length
  ? selection.map(Number)
  : action === "start"
    ? [20]
    : Array.from({ length: 19 }, (_, i) => i + 2);
const errors = [];
for (const n of steps) {
  if (!Number.isInteger(n) || n < 2 || n > 20)
    throw Error("Choose a number from 2 to 20.");
  const folder = readdirSync(root).find((dir) =>
    dir.startsWith("step-" + String(n).padStart(2, "0") + "-"),
  );
  const cwd = join(root, folder);
  console.log("\n" + folder);
  function run(entry, ...args) {
    const child = spawnSync(process.execPath, [entry, ...args], {
      cwd,
      stdio: action === "start" ? "inherit" : "pipe",
      encoding: "utf8",
      maxBuffer: 8000000,
      env: {
        ...process.env,
        STOCKROOM_STAGE: "local",
        APP_ORIGIN: "http://localhost:8787",
        CF_SEND_METRICS: "false",
        WRANGLER_SEND_METRICS: "false",
      },
    });
    if (child.error) throw child.error;
    if (child.status !== 0) {
      const log =
        String(child.stdout || "") + "\n" + String(child.stderr || "");
      console.error(
        log
          .split("\n")
          .filter((x) => !x.startsWith('{"event":'))
          .slice(-30)
          .join("\n"),
      );
      throw Error(entry + " failed");
    }
    if (child.stdout)
      for (const line of child.stdout.split("\n"))
        if (
          /PASS |inspected|retrieval cases|Tests +\d+ passed|built in|architecture checks/.test(
            line,
          )
        )
          console.log(line);
  }
  // Keep Vitest and its Workers plugin in the same dependency tree after
  // a standalone step install. CI normally uses the shared root install.
  const base = existsSync(join(cwd, "node_modules", "vitest", "vitest.mjs"))
    ? cwd
    : root;
  const dep = (file) => resolve(base, "node_modules", file);
  try {
    if (!existsSync(dep("typescript/bin/tsc")))
      throw Error("Use npm ci in learn-mcp first.");
    if (n >= 9) run("bundle.mjs");
    const wants = (s) => action === s || action === "verify";
    if (action === "start") {
      run("local/server.mjs");
      break;
    }
    if (wants("check")) {
      run(dep("cf/bin/cf"), "workers", "types");
      run(dep("typescript/bin/tsc"), "--pretty", "false");
      if (n >= 17 && existsSync(join(cwd, "scripts/check-architecture.mjs")))
        run("scripts/check-architecture.mjs");
    }
    if (wants("test")) run("test/run.mjs");
    if (wants("build")) run(dep("vite/bin/vite.js"), "build");
    if (wants("worker")) run(dep("vitest/vitest.mjs"), "run");
    console.log("OK", action, n);
  } catch (e) {
    console.error(folder, e.message);
    errors.push(n);
  }
}
if (errors.length) {
  console.error("Failed steps", errors.join(", "));
  process.exitCode = 1;
}
