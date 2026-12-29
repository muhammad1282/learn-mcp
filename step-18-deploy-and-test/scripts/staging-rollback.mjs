import { execFileSync } from "node:child_process";
import { setTimeout as wait } from "node:timers/promises";
import { fileURLToPath } from "node:url";
const name = "learn-mcp-step-18-staging";
const origin = "https://" + name + ".umar050710.workers.dev";
const previous = "d25635ec-f098-4c1c-8f15-c40423ef3a31";
const current = "1b56b40d-027c-4bfa-aedb-a878369c2d33";
async function verify(id) {
  const expected = id === current ? "sqlite-v2" : null;
  for (let attempt = 0; attempt < 15; attempt++) {
    const res = await fetch(origin + "/health?check=" + crypto.randomUUID(), {
      redirect: "error",
      signal: AbortSignal.timeout(10000),
    });
    if (
      res.ok &&
      (await res.json()).step === 18 &&
      res.headers.get("x-stockroom-stage") === expected
    ) {
      console.log("verified", id, expected);
      return;
    }
    await wait(2000);
  }
  throw Error("Probe mismatch for " + id);
}
async function route(id) {
  execFileSync(
    process.execPath,
    [
      "../node_modules/cf/bin/cf",
      "workers",
      "deployments",
      "create",
      "--worker",
      name,
      "--strategy",
      "percentage",
      "--versions",
      JSON.stringify([{ version_id: id, percentage: 100 }]),
    ],
    { cwd: fileURLToPath(new URL(".", import.meta.url)), timeout: 60000 },
  );
  await verify(id);
}
if (process.argv[2] === "--exercise") {
  await verify(current);
  try {
    await route(previous);
  } finally {
    await route(current);
  }
} else await verify(current);
