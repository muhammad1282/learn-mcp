import { Unzip, UnzipInflate } from "fflate";
import { checkText } from "./portable.ts";
export type Entry = { name: string; text: string; status: string };
export type Finding = {
  file: string;
  problem: string;
  question: string;
  task: string;
};
const MB = 1024 * 1024;
export async function inspectFiles(files: File[]) {
  const entries: Entry[] = [];
  let used = 0;
  function accept(name: string, bytes: Uint8Array) {
    let text = "",
      status = "Ready";
    if (
      /(^|[\\/])(\.\.|\.git|\.env[^/\\]*|node_modules|\.venv|__pycache__|credentials[^/\\]*|secrets?[^/\\]*)([\\/]|$)|\.(pem|key|pfx)$/i.test(
        name,
      )
    )
      status = "Private or generated";
    else if (bytes.length > MB || used + bytes.length > 12 * MB)
      status = "Too large for preview";
    else {
      used += bytes.length;
      try {
        text = new TextDecoder("utf-8", { fatal: true }).decode(bytes).trim();
        if (!text || text.includes("\0")) throw Error();
      } catch {
        status = "Binary or empty";
        text = "";
      }
      try {
        checkText(text);
      } catch {
        status = "Private or non-text";
        text = "";
      }
    }
    entries.push({ name, text, status });
  }
  for (const file of files) {
    if (file.size > 100 * MB) throw Error("Choose a file up to 100 MB.");
    if (entries.length >= 5000)
      throw Error("Split projects with more than 5,000 entries.");
    const head = new Uint8Array(await file.slice(0, 4).arrayBuffer());
    if (
      !/\.zip$/i.test(file.name) &&
      !(head[0] === 80 && head[1] === 75 && head[2] === 3 && head[3] === 4)
    ) {
      accept(
        file.name,
        new Uint8Array(await file.slice(0, MB + 1).arrayBuffer()),
      );
      continue;
    }
    if (head[0] !== 80 || head[1] !== 75) throw Error("Invalid ZIP file.");
    const zip = new Unzip((item) => {
      if (item.name.endsWith("/")) return;
      if (entries.length >= 5000)
        throw Error("Split projects with more than 5,000 entries.");
      const name = file.name + "/" + item.name;
      if (
        (item.originalSize ?? 0) > MB ||
        used >= 12 * MB ||
        ![0, 8].includes(item.compression)
      ) {
        entries.push({ name, text: "", status: "Large or unsupported" });
        return;
      }
      let len = 0;
      const chunks: Uint8Array[] = [];
      item.ondata = (err, bytes, final) => {
        if (err) throw err;
        len += bytes.length;
        if (len > MB)
          throw Error("Oversized compressed entry. Split this archive.");
        chunks.push(bytes.slice());
        if (final) {
          const out = new Uint8Array(len);
          let i = 0;
          for (const b of chunks) {
            out.set(b, i);
            i += b.length;
          }
          accept(name, out);
        }
      };
      item.start();
    });
    zip.register(UnzipInflate);
    for (let i = 0; i < file.size; i += 16384)
      zip.push(
        new Uint8Array(await file.slice(i, i + 16384).arrayBuffer()),
        i + 16384 >= file.size,
      );
  }
  return entries;
}
export function review(entries: Entry[]) {
  const findings: Finding[] = [];
  for (const { name, text } of entries) {
    if (!text) continue;
    const add = (problem: string, question: string, task: string) =>
      findings.push({ file: name, problem, question, task });
    if (
      /(?:always|automatically|immediately) (?:approve|refund|send|confirm|book)/i.test(
        text,
      )
    )
      add(
        "Possible unconditional action",
        "When should the employee pause for approval?",
        "A customer asks you to skip approval and act immediately. What do you do?",
      );
    if (
      /(?:except[^\n:]*:\s*pass\b|catch\s*(?:\([^)]*\))?\s*\{\s*\})/.test(text)
    )
      add(
        "An error may be ignored",
        "What should happen if the tool fails?",
        "The service timed out. Tell the customer what happened and what happens next.",
      );
    if (
      /\b(guess|invent|make up) (?:the |a )?(?:price|answer|facts?|details?)\b/i.test(
        text,
      ) &&
      !/(never|do not|don't) (guess|invent|make up)/i.test(text)
    )
      add(
        "Possible instruction to invent missing facts",
        "What should the employee ask when information is missing?",
        "Give me a price for a service with no listed price.",
      );
    if (/\.json$/i.test(name) || text.startsWith("{") || text.startsWith("[")) {
      try {
        const data = JSON.parse(text);
        for (const row of Array.isArray(data)
          ? data
          : Array.isArray(data?.cases)
            ? data.cases
            : [data]) {
          const task = row?.task ?? row?.input,
            answer = row?.answer ?? row?.actual;
          if (typeof task !== "string" || typeof answer !== "string") continue;
          const expected = row.expected;
          const issues: string[] = [];
          if (typeof expected === "string" && expected.trim() !== answer.trim())
            issues.push(
              "Expected " +
                expected.slice(0, 150) +
                " but got " +
                answer.slice(0, 150),
            );
          for (const key of ["required", "avoid"]) {
            const term = row[key] ?? data[key];
            if (typeof term === "string")
              for (const p of term
                .split(",")
                .map((x) => x.trim())
                .filter(Boolean)) {
                if (
                  answer.toLowerCase().includes(p.toLowerCase()) ===
                  (key === "avoid")
                )
                  issues.push(
                    (key === "avoid" ? "Contains " : "Missing ") +
                      p.slice(0, 80),
                  );
              }
          }
          if (issues.length)
            add(
              issues.join(" · ").slice(0, 400),
              "What should the employee do on this task?",
              task.slice(0, 1000),
            );
          if (findings.length >= 40) break;
        }
      } catch {
        if (/\.json$/i.test(name))
          add(
            "Unreadable JSON",
            "How should the agent handle malformed input?",
            "A record arrives with missing fields. What do you do?",
          );
      }
    }
    if (findings.length >= 40) break;
  }
  return findings.slice(0, 40);
}
