import { defineConfig } from "vitest/config";
import { cloudflareTest } from "@cloudflare/vitest-plugin";
process.env.AUTH_SECRET = crypto.randomUUID() + crypto.randomUUID();
export default defineConfig({
  plugins: [cloudflareTest({ config: true })],
  test: { testTimeout: 60000, include: ["test/**/*.worker.test.ts"] },
});
