import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const read = (file) => readFileSync(new URL("../" + file, import.meta.url), "utf8");
const sources = readdirSync(fileURLToPath(new URL("../src/", import.meta.url)), { recursive: true })
  .filter((name) => name.endsWith(".ts")).map((name) => "src/" + name);
const rules = [
  [/["']pg["']|\.BUSINESS_DB\b|\.AUTH_DB\b/, "src/access.ts", "database access"],
  [/\b(?:BEGIN|COMMIT|ROLLBACK|set_config)\b/, "src/business.ts", "tenant transaction"],
  [/\.storage\b/, "src/quota.ts", "quota storage"],
  [/\b(?:tenant|user|role|orgId|userId)\s*:\s*z\./, null, "caller identity in schema"],
];
function inspect(file, source) {
  for (const [pattern, owner, label] of rules) {
    if (file !== owner && pattern.test(source)) throw Error(file + " violates " + label);
  }
}
for (const file of [...sources, "widget.tsx"]) inspect(file, read(file));
assert.throws(() => inspect("widget.tsx", 'import pg from "pg"'), /database access/);
assert.throws(() => inspect("src/tools.ts", "tenant: z.string()"), /identity/);
assert.match(read("db/business.sql"), /FORCE ROW LEVEL SECURITY/i);
assert.match(read("src/business.ts"), /set_config\('app.tenant',\$1,true\)/);
assert.match(read("src/access.ts"), /actor\.user !== claims\.sub/);
assert.doesNotMatch(read("widget.tsx"), /from ["']\.\/src\//);
console.log("PASS Rehearsal architecture checks and two negative controls");
