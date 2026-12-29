import { defineConfig, bindings, exports, triggers } from "cf/config";
import * as entrypoint from "./src/worker.ts" with { type: "cf-worker" };
import type { Message } from "./src/tenant.ts";
// The emulator requires a password even when no local database is used.
const emulatorUrl = new URL("postgres://local@127.0.0.1:5432/stockroom");
emulatorUrl.password = crypto.randomUUID();
export default defineConfig(({ mode }) => {
  const stage =
    process.env.STOCKROOM_STAGE ??
    (["dev", "staging", "production"].includes(mode ?? "") ? mode! : "local");
  if (!["local", "dev", "staging", "production"].includes(stage))
    throw Error("Invalid stage");
  const free = stage === "staging" && process.env.FREE_STAGE === "1";
  const local = stage === "local";
  const name =
    "learn-mcp-step-18" +
    (stage === "staging" || stage === "dev" ? "-" + stage : "");
  const site = process.env.APP_ORIGIN ?? "http://localhost:8787";
  if (!local && (!site.startsWith("https://") || new URL(site).origin !== site))
    throw Error("Supply the exact stage APP_ORIGIN");
  function required(key: string) {
    if (!local && !process.env[key]) throw Error("Missing " + key);
    return process.env[key];
  }
  const drive = (key: string) =>
    bindings.hyperdrive({
      id: required(key + "_ID") ?? (key === "SHARED" ? "0" : "1").repeat(32),
      dev: {
        connectionString: process.env[key + "_LOCAL_URL"] ?? emulatorUrl.href,
      },
    });
  return {
    worker: {
      entrypoint,
      name,
      ...(stage === "production" && process.env.CUSTOM_DOMAIN
        ? { domains: [process.env.CUSTOM_DOMAIN] }
        : {}),
      compatibilityDate: "2026-12-16",
      observability: {
        enabled: true,
        redactQueryString: true,
        traces: { enabled: true, headSamplingRate: 0.1 },
      },
      exports: {
        ...(free
          ? { StageLogin: exports.durableObject({ storage: "sqlite" }) }
          : {}),
        UserState: exports.durableObject({ storage: "sqlite" }),
        SalesReport: exports.workflow({ name: name + "-sales" }),
      },
      triggers: [
        triggers.queue({
          name: name + "-import",
          maxBatchSize: 1,
          maxRetries: 3,
          deadLetterQueue: name + "-failed",
        }),
        triggers.queue({ name: name + "-failed" }),
        triggers.queue({ name: name + "-events", maxRetries: 4 }),
      ],
      env: {
        APP_ORIGIN: bindings.text(site),
        CACHE: bindings.kv({ id: required("KV_ID") }),
        ...(free
          ? {
              STAGE_SHARED: bindings.secret(),
              STAGE_ENTERPRISE: bindings.secret(),
              STAGE_SEED: bindings.secret(),
            }
          : {
              SHARED: drive("SHARED"),
              ENTERPRISE: drive("ENTERPRISE"),
              AUTH_DB: bindings.d1({
                name: process.env.STOCKROOM_AUTH_NAME ?? name + "-auth",
                id: required("AUTH_DB_ID"),
              }),
            }),
        AUTH_SECRET: bindings.secret(),
        AUTH_TABLES: bindings.text(
          free
            ? "stage"
            : process.env.STOCKROOM_AUTH_NAME
              ? "scoped"
              : "default",
        ),

        ...(!local ? { AI: bindings.ai() } : {}),
        IMPORTS: bindings.queue<Message>({ name: name + "-import" }),
        EVENTS: bindings.queue<Message>({ name: name + "-events" }),
        CONFIRM_SECRET: bindings.secret(),
      },
    },
  };
});
