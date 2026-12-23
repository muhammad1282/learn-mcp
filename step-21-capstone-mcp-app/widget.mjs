import { resolve } from "node:path";
import { build } from "esbuild";
import { readFile, mkdir, writeFile } from "node:fs/promises";
const bundle = await build({
  entryPoints: ["widget.tsx"],
  bundle: true,
  // ProjectDesk lives in a separately installed app. Use the renderer’s
  // React instance for both components or hooks can fail in the iframe.
  alias: { react: resolve("node_modules/react") },
  write: false,
  minify: true,
  jsx: "automatic",
  format: "iife",
  target: "es2022",
  define: { "process.env.NODE_ENV": '"production"' },
});
const styles = await Promise.all(
  ["style", "studio", "import"].map((f) =>
    readFile("rehearsal/src/" + f + ".css", "utf8"),
  ),
);
await mkdir("preview", { recursive: true });
await writeFile(
  "preview/app.html",
  `<!doctype html><html lang="en" data-surface="mcp"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${styles.join("\n")}
body{overflow:auto;height:auto;font:15px system-ui;background:#f6f7fc;color:#21243a}#root{height:auto;padding:18px}.bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:24px}.bar strong{margin-right:auto;font-size:19px}.bar button[aria-pressed=true],.work button{background:#503be0;color:white}.work{max-width:690px;margin:auto;padding:24px;display:grid;gap:16px}.work label{display:grid;gap:6px}.work :is(input,textarea,select){padding:12px;border:1px solid #cbd1de;border-radius:9px;font:inherit;min-width:0;width:100%}.work button:hover:not(:disabled),.bar button[aria-pressed=true]:hover:not(:disabled){background:#402eb6;color:#fff}.work button{padding:12px;border-radius:9px}.work p{overflow-wrap:anywhere;white-space:pre-wrap}.work li{margin:8px 0}.work h1{font-size:24px}.work button:disabled{opacity:.5}
</style></head><body><div id="root"></div><script>${bundle.outputFiles[0].text.replace(/<\/script/gi, "<\\/script")}</script></body></html>`,
);
