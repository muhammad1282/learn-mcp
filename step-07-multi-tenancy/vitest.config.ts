import { defineConfig } from "vitest/config";
import { cloudflareTest } from "@cloudflare/vitest-plugin";
process.env.AUTH_SECRET = crypto.randomUUID() + crypto.randomUUID();
for (const name of [
  "CONFIRM_SECRET",
  "STRIPE_KEY",
  "STRIPE_WEBHOOK",
  "DATABASE_URL",
])
  process.env[name] = crypto.randomUUID() + crypto.randomUUID();
import { buildSync } from "esbuild";
import { resolve } from "node:path";
import { createRequire } from "node:module";
const req = createRequire(import.meta.url);
const sso = resolve(".cloudflare/test-sso.mjs");
buildSync({
  entryPoints: [req.resolve("@better-auth/sso")],
  bundle: true,
  platform: "node",
  format: "esm",
  external: [
    "better-auth",
    "better-call",
    "@better-auth/core",
    "@better-auth/utils",
    "@better-fetch/fetch",
    "zod",
    "jose",
  ],
  outfile: sso,
  banner: {
    js: 'import {createRequire as __stockroomRequire} from "node:module";const require=__stockroomRequire(import.meta.url);',
  },
});
export default defineConfig({
  resolve: { alias: { "@better-auth/sso": sso } },
  plugins: [cloudflareTest({ config: true })],
  test: { testTimeout: 150000, include: ["test/**/*.worker.test.ts"] },
});
