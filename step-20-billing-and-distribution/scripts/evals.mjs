// Default mode never opens a network connection. --live is opt-in and can cost money.
import { readFile, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { lab } from "../local/app.mjs";
import { build } from "../src/register.ts";
const read = async (name) =>
  JSON.parse(await readFile("evals/" + name + ".json", "utf8"));
const cases = await read("choices");
cases.push(...(await read("widgets")));
const demo = await lab();
try {
  const tools = (await build(await demo.session())).tools;
  for (const t of cases) {
    const entry = tools.get(t.tool);
    assert.ok(entry, "Unknown " + t.tool);
    for (const key of entry.example.required ?? [])
      assert.ok(key in t.args, t.id + " missing " + key);
    for (const key of Object.keys(t.args))
      assert.ok(
        Object.hasOwn(entry.example.properties, key),
        t.id + " unexpected " + key,
      );
    const screens = {
      sales_dashboard: "dashboard",
      list_orders: "orders",
      get_sales_summary: "chart",
      open_order_form: "form",
      start_sales_report: "report",
      generate_sales_report: "report",
    };
    assert.equal(t.widget, screens[t.tool] ?? "text");
  }
  console.log(
    cases.length +
      " local fixtures checked. Client and model scores are pending.",
  );
} finally {
  await demo.close();
}
if (!process.argv.includes("--live")) process.exit(0);
const {
  ANTHROPIC_API_KEY: key,
  ANTHROPIC_MODEL: model,
  STAGING_MCP_URL: url,
  STAGING_READ_TOKEN: token,
  ALLOW_PAID_EVALS: allow,
} = process.env;
if (
  !key ||
  !model ||
  !token ||
  allow !== "yes" ||
  !url?.startsWith("https://") ||
  !url.endsWith("/mcp")
)
  throw Error("Explicit staging configuration and paid opt-in required");
const r = await fetch(url, {
  method: "POST",
  redirect: "error",
  headers: {
    "content-type": "application/json",
    accept: "application/json, text/event-stream",
    authorization: "Bearer " + token,
  },
  body: JSON.stringify({
    jsonrpc: "2.0",
    id: 1,
    method: "tools/list",
    params: {},
  }),
});
assert.ok(r.ok, "Staging tools/list failed");
const text = await r.text();
const tools = JSON.parse(
  text.startsWith("{")
    ? text
    : text
        .split("\n")
        .find((l) => l.startsWith("data:"))
        .slice(5),
).result.tools;
const api = async (body) => {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    redirect: "error",
    headers: {
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
      "anthropic-beta": "mcp-client-2025-11-20",
      "content-type": "application/json",
    },
    body: JSON.stringify({ model, max_tokens: 450, ...body }),
  });
  if (!res.ok) throw Error("Evaluation service HTTP " + res.status);
  return (await res.json()).content;
};
const rows = ["case,mode,expected,chosen,exact_args,result"];
const descriptions = tools.map((t) => ({
  name: t.name,
  description: t.description,
  input_schema: t.inputSchema,
}));
const reads = ["list_orders", "get_sales_summary", "describe_schema"].filter(
  (name) =>
    tools.some((t) => t.name === name && t.annotations?.readOnlyHint === true),
);
for (const t of cases) {
  const messages = [{ role: "user", content: t.prompt }];
  const choice = (await api({ messages, tools: descriptions })).find(
    (b) => b.type === "tool_use",
  );
  let eq = true;
  try {
    assert.deepEqual(choice?.input, t.args);
  } catch {
    eq = false;
  }
  rows.push(
    [
      t.id,
      "choice",
      t.tool,
      choice?.name ?? "none",
      eq,
      choice?.name === t.tool && eq ? "pass" : "review",
    ].join(","),
  );
  if (
    ["choices-1", "choices-6", "choices-11"].includes(t.id) &&
    reads.includes(t.tool)
  ) {
    const content = await api({
      messages,
      mcp_servers: [
        { type: "url", url, name: "stockroom", authorization_token: token },
      ],
      tools: [
        {
          type: "mcp_toolset",
          mcp_server_name: "stockroom",
          default_config: { enabled: false },
          configs: Object.fromEntries(reads.map((k) => [k, { enabled: true }])),
        },
      ],
    });
    const first = content.find((x) => x.type === "mcp_tool_use");
    const success =
      first?.name === t.tool &&
      content.some(
        (x) =>
          x.type === "mcp_tool_result" &&
          x.tool_use_id === first.id &&
          !x.is_error,
      );
    rows.push(
      [
        t.id,
        "read",
        t.tool,
        first?.name ?? "none",
        "",
        success ? "pass" : "review",
      ].join(","),
    );
  }
}
await writeFile("evals/live-" + Date.now() + ".csv", rows.join("\n"));
if (rows.some((x) => x.endsWith("review"))) process.exitCode = 1;
