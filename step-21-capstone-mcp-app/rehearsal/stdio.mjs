import { readFileSync } from "node:fs";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { openStore } from "./src/store.ts";
import { makeServer } from "./src/mcp.ts";
import { generateWork } from "./local-model.mjs";
const s = openStore();
const page = readFileSync(
  new URL("./dist/index.html", import.meta.url),
  "utf8",
).replace('data-surface="web"', 'data-surface="mcp"');
serveStdio(() => makeServer(s, page, generateWork));
