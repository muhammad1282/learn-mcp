import { writeFileSync } from "node:fs";
const observed = [];
export function record(c, result) {
  const actual = c.tool.startsWith("open_")
    ? result.structuredContent.screen
    : c.answer
      ? JSON.parse(result.content[0].text).issues.length
      : result.content[0].text.includes(c.result) ? c.result : null;
  observed.push([c.tool, c.result, actual]);
}
export function saveReport() {
  if (process.env.REHEARSAL_REPORT !== "1") return;
  if (observed.length !== 25 || observed.some(([,expected,actual]) => expected !== actual))
    throw new Error("Incomplete or failed evaluation");
  const rows = observed.map(([tool, expected, actual], i) =>
    `| ${i+1} | ${tool} | ${expected} | ${actual} | Pass |`);
  writeFileSync("eval/protocol.md", [
    "# Local Rehearsal evaluation", "",
    "25 of 25 tool checks passed. IDs follow [the local cases](../test/cases.json). The test explicitly calls each tool using a disposable database. It checks the screen name, matching text fragment or phrase issue count. No private employee records are exported.", "",
    "This does not measure how a host selects tools. Record those observations separately in [the host worksheet](prompts.csv).", "",
    "| ID | Tool | Expected | Observed | Result |", "|---|---|---|---|---|", ...rows, ""
  ].join("\n"));
}
