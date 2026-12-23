import { defineConfig } from "vitest/config";
import { cloudflareTest } from "@cloudflare/vitest-plugin";
export default defineConfig({
  plugins: [cloudflareTest({ config: true })],
  // Include the initial workerd cold start on slower development machines.
  test: { testTimeout: 30000, include: ["test/**/*.worker.test.ts"] },
});
