import { build } from "esbuild";
import { readFile, mkdir, writeFile } from "node:fs/promises";
const js = await build({
  entryPoints: ["src/app.tsx"],
  loader: { ".py": "text" },
  bundle: true,
  write: false,
  format: "iife",
  minify: true,
  target: "es2022",
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  legalComments: "inline",
});
const files = ["inter", "manrope"];
const typography = await Promise.all(
  files.map(async (name) => {
    const bytes = await readFile(
      "node_modules/@fontsource-variable/" +
        name +
        "/files/" +
        name +
        "-latin-wght-normal.woff2",
    );
    return (
      "@font-face{font-family:" +
      name +
      ";font-weight:100 900;font-display:swap;src:url(data:font/woff2;base64," +
      bytes.toString("base64") +
      ") format('woff2')}"
    );
  }),
);
const css =
  (await readFile("src/style.css", "utf8")) +
  "\n" +
  (await readFile("src/studio.css", "utf8")) +
  "\n" +
  (await readFile("src/import.css", "utf8"));
const markup =
  '<!doctype html><html lang="en" data-surface="web"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Rehearsal · AI employee training</title><style>' +
  typography.join("") +
  css +
  '</style></head><body><div id="root"></div><script>' +
  js.outputFiles[0].text.replace(/<\/script/gi, "<\\/script") +
  "</script></body></html>";
await mkdir("dist", { recursive: true });
await writeFile("dist/index.html", markup);
