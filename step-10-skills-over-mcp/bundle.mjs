import { build } from "esbuild";
import { mkdir, readFile, writeFile } from "node:fs/promises";

const bundle = await build({
  entryPoints: ["src/widget.tsx"],
  bundle: true,
  format: "iife",
  write: false,
  minify: true,
  target: "es2022",
  legalComments: "inline",
  define: { "process.env.NODE_ENV": '"production"' },
});
const css = await readFile("src/widget.css", "utf8");
const script = bundle.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
const html = `<!doctype html>
<html data-mode="host" lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Stockroom · Sales</title><style>${css}</style>
</head><body><div id="root"></div><script>${script}</script></body></html>`;
await mkdir("dist", { recursive: true });
await writeFile("dist/widget.html", html);
