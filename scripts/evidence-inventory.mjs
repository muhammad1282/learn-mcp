import { readdirSync, readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const folders = readdirSync(root).filter(name => /^step-\d\d-/.test(name));
const seen = new Map();
const rows = [];
for (let n = 1; n <= 21; n++) {
  const step = String(n).padStart(2, "0");
  const folder = folders.find(name => name.startsWith("step-" + step + "-"));
  if (!folder) { rows.push([step, "folder missing"]); continue; }
  const path = name => join(root, folder, name);
  const notes = existsSync(path("NOTES.md")) ? readFileSync(path("NOTES.md"), "utf8") : "";
  function screenshot(name) {
    if (!existsSync(path(name))) return "missing";
    const bytes = readFileSync(path(name));
    if (bytes.length < 33 || bytes.subarray(0,8).toString("hex") !== "89504e470d0a1a0a") return "invalid";
    for (const [label, previous] of seen) if (previous.equals(bytes)) return "duplicate " + label;
    seen.set(step + "/" + name, bytes);
    return bytes.readUInt32BE(16) + "x" + bytes.readUInt32BE(20);
  }
  const url = notes.split(/\r?\n/)[0];
  const live = /^https:\/\/\S+\/mcp$/.test(url) ? (url.includes("staging") ? "staging" : "listed") : "missing";
  const review = [];
  if (!notes) review.push("missing notes");
  if (/^Hours:.*___/m.test(notes)) review.push("hours");
  if (/^- What .*:\s*$/m.test(notes)) review.push("reflection");
  if (/technical draft/i.test(notes)) review.push("draft");
  if ([4,8,10,15,18,21].includes(n) && !/^Defence video:\s*https:\/\//m.test(notes)) review.push("defence");
  if (n === 21 && !/^Demo video:\s*https:\/\//m.test(notes)) review.push("demo");
  rows.push([step, live, screenshot("claude.png"), screenshot("chatgpt.png"), review.join(", ") || "review manually"]);
}
console.log("# Submission evidence inventory\n");
console.log("Run `node scripts/evidence-inventory.mjs` from the fork root to refresh. Dimensions indicate a PNG header only. Check image content, live behavior, tags and personal reflections separately.\n");
console.log("| Step | MCP URL in notes | Claude | ChatGPT | Notes to review |\n|---|---|---|---|---|");
for (const row of rows) console.log("| " + row.join(" | ") + " |");
