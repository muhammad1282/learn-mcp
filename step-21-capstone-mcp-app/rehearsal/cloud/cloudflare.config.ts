import { defineConfig, bindings, exports } from "cf/config";
import * as entrypoint from "./src/worker.ts" with { type: "cf-worker" };

const stage = process.env.REHEARSAL_STAGE ?? "local";
if (!["local", "staging", "production"].includes(stage))
  throw Error("Unknown stage");
const name =
  stage === "staging" ? "learn-mcp-step-21-staging" : "learn-mcp-step-21";
const local = stage === "local";
const origin = process.env.APP_ORIGIN ?? "http://localhost:8787";
const id = process.env.HYPERDRIVE_ID;
if (
  !local &&
  (!id ||
    !process.env.AUTH_DB_ID ||
    !origin.startsWith("https://") ||
    new URL(origin).origin !== origin)
)
  throw Error(
    "Set APP_ORIGIN, HYPERDRIVE_ID and AUTH_DB_ID for this environment",
  );

export default defineConfig({
  worker: {
    name,
    compatibilityDate: "2026-12-16",
    entrypoint,
    exports: { PracticeLimit: exports.durableObject({ storage: "sqlite" }) },
    observability: {
      enabled: true,
      redactQueryString: true,
      traces: { enabled: true, headSamplingRate: 0.1 },
    },
    env: {
      APP_ORIGIN: bindings.text(origin),
      AUTH_SECRET: bindings.secret(),
      AUTH_DB: bindings.d1({
        name: name + "-auth",
        id: process.env.AUTH_DB_ID,
      }),
      BUSINESS_DB: bindings.hyperdrive({
        id: id ?? "00000000000000000000000000000000",
        dev: {
          connectionString:
            process.env.LOCAL_PG_URL ??
            "postgres://local:unused@127.0.0.1:5432/rehearsal",
        },
      }),
    },
  },
});
