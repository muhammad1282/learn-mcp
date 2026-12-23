// A static check cannot prove runtime permissions, data flow, dynamically composed SQL or an external configuration.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { basename, join } from "node:path";
const errors = [];
function scan(file, code) {
  const name = basename(file);
  const rules = [
    [
      "database driver",
      /\b(?:from|import|require)\s*\(?\s*["'](?:pg|postgres|@neondatabase\/serverless)["']/,
      ["worker.ts"],
    ],
    ["tenant setting", /set_config\s*\(/i, ["tenant.ts"]],
    ["open transaction", /["']BEGIN["']/, ["worker.ts"]],
    ["secret access", /\b(?:env|process\.env)\.[A-Z_]+/, ["worker.ts"]],
    ["identity in schema", /\b(?:orgId|userId)\s*:\s*z\./, []],
    ["raw storage namespace", /(?:CACHE\.|\.getByName\()/, ["worker.ts"]],
    [
      "widget server import",
      /from\s*["']\.\.?\//,
      name === "widget.tsx" ? [] : [name],
    ],
  ];
  for (const [rule, pattern, allowed] of rules) {
    const m = pattern.exec(code);
    if (m && !allowed.includes(name))
      errors.push(
        rule + " | " + file + ":" + code.slice(0, m.index).split("\n").length,
      );
  }
}
function walk(path) {
  const files = readdirSync(path);
  if (!files.length) throw Error("Empty folder " + path);
  for (const f of files) {
    const file = join(path, f);
    if (statSync(file).isDirectory()) walk(file);
    else if (/\.(?:ts|tsx|js|mjs)$/.test(f))
      scan(file, readFileSync(file, "utf8"));
  }
}
for (const f of [
  "src/worker.ts",
  "src/tenant.ts",
  "src/register.ts",
  "src/sales.ts",
  "src/widget.tsx",
  "test/tenancy/isolation.mjs",
  "test/run.mjs",
  "local/app.mjs",
])
  if (!statSync(f).isFile()) throw Error("Missing " + f);
walk("src");
if (process.argv.includes("--negative-control"))
  scan("src/sales.ts", 'import { Client } from "pg"');
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else console.log("PASS architecture checks · Stockroom 18");
