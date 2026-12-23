import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const script = readFileSync(
  new URL("../src/login.html", import.meta.url),
  "utf8",
)
  .split("<script>")[1]
  .split("</script>")[0];

for (const [ttl, status, expected] of [
  [-1, 200, "expired"],
  [600, 401, "staff email"],
  [600, 429, "Too many"],
  [600, 500, "HTTP 500"],
  [600, 200, "/consent"],
]) {
  test("Staff sign-in reports " + expected, async () => {
    let calls = 0,
      destination = "";
    const fields = {};
    const ctx = {
      URLSearchParams,
      document: { getElementById: (id) => (fields[id] ??= {}) },
      location: {
        pathname: "/login",
        search: "?sig=test&exp=" + (Math.floor(Date.now() / 1000) + ttl),
        assign: (url) => {
          destination = url;
        },
      },
      fetch: async () => {
        calls++;
        return Response.json({ url: "/consent" }, { status });
      },
    };
    runInNewContext(script, ctx);
    await ctx.send("sign-in/email", {});
    assert.equal(calls, ttl < 0 ? 0 : 1);
    assert.ok((destination || fields.error.textContent).includes(expected));
  });
}
