import { it, expect } from "vitest";
import { rpc } from "./rpc";
it("advertises the two tools", async () => {
  const list = await rpc("tools/list");
  expect(list.tools.map((t: { name: string }) => t.name).sort()).toEqual([
    "get_time",
    "greet",
  ]);
});
it("trims names and rejects blank, oversized and unexpected fields", async () => {
  const greet = (args: Record<string, unknown>) =>
    rpc("tools/call", { name: "greet", arguments: args });
  expect((await greet({ name: "  Ali " })).structuredContent.greeting).toBe(
    "Hello, Ali! Welcome to Stockroom.",
  );
  for (const args of [
    { name: "   " },
    { name: "x".repeat(61) },
    { name: "Ali", extra: 1 },
  ]) {
    expect((await greet(args)).isError).toBe(true);
  }
});
it("keeps twenty concurrent greetings separate", async () => {
  await Promise.all(
    Array.from({ length: 20 }, async (_, i) => {
      const name = "Learner " + i;
      const result = await rpc(
        "tools/call",
        { name: "greet", arguments: { name } },
        i + 1,
      );
      expect(result.structuredContent.greeting).toBe(
        "Hello, " + name + "! Welcome to Stockroom.",
      );
    }),
  );
});
it("supports Lahore, uses UTC by default and handles a bad zone", async () => {
  const time = (timezone?: string) =>
    rpc("tools/call", { name: "get_time", arguments: { timezone } });
  expect((await time()).structuredContent.timezone).toBe("UTC");
  expect((await time("Asia/Karachi")).structuredContent.local).toMatch(
    /GMT\+5|PKT/,
  );
  expect((await time("Nowhere/None")).isError).toBe(true);
});
