import { z } from "zod";
import { blank, instructions, type JobVersion, type JobSpec } from "./jobs.ts";

export const fileLimit = 64 * 1024;
export const instructionsLimit = 6000;
export const caseSchema = z.strictObject({
  task: z.string().trim().min(1).max(1200),
  answer: z.string().trim().min(1).max(6000),
});
export type Recorded = z.infer<typeof caseSchema>;
const text = (n: number) => z.string().trim().max(n);
const fileSchema = z.strictObject({
  tests: z
    .array(z.strictObject({ input: text(1200), expectedBehavior: text(900) }))
    .max(40)
    .optional(),
  name: text(32).optional(),
  role: text(56).optional(),
  instructions: text(instructionsLimit).optional(),
  system_prompt: text(instructionsLimit).optional(),
  prompt: text(instructionsLimit).optional(),
  task: text(900).optional(),
  answer: text(6000).optional(),
  required: text(80).optional(),
  avoid: text(80).optional(),
  maxWords: z.int().min(1).max(300).optional(),
  cases: z.array(caseSchema).min(1).max(20).optional(),
});
export const secretWarning =
  "Remove secrets and credentials before importing. Use fictional tasks and answers.";
export function checkText(input: string) {
  if (/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(input))
    throw Error("Choose a UTF-8 text file. Binary files are unsupported.");
  if (
    /-----BEGIN [A-Z ]*PRIVATE KEY-----|(?:sk-|ghp_|github_pat_)[a-zA-Z0-9_-]{16,}|\bBearer\s+[a-z0-9._~-]{12,}|(?:password|api[_ -]?key|access[_ -]?token|client[_ -]?secret)["']?\s*[:=]\s*["']?[^\s"']{4,}/i.test(
      input,
    )
  )
    throw Error(secretWarning);
}
export function hasChecks(s: Pick<JobSpec, "required" | "avoid" | "maxWords">) {
  return !!(
    s.required.replace(/,/g, "").trim() ||
    s.avoid.replace(/,/g, "").trim() ||
    s.maxWords
  );
}
export const exampleImport = {
  name: "Lina",
  role: "Booking assistant",
  instructions:
    "Draft a polite reply to customers asking for a meeting. Ask for their time zone before confirming a time. Never claim a booking is confirmed.",
  task: "Can I book a demo at 3 tomorrow?",
  required: "time zone",
  avoid: "confirmed",
  maxWords: 45,
};
export function parseUpload(input: string, file = "") {
  if (new TextEncoder().encode(input).length > fileLimit)
    throw Error("Choose a file under 64 KB.");
  const raw = input.trim();
  if (!raw) throw Error("Choose a file with instructions or answers.");
  if (file && !/\.(txt|md|json)$/i.test(file))
    throw Error(
      "Choose a .txt, .md or .json file. Code, ZIPs and model files cannot be imported.",
    );
  checkText(raw);
  let value: unknown;
  if (/\.json$/i.test(file) || (!file && /^[{\[]/.test(raw))) {
    try {
      value = JSON.parse(raw);
    } catch {
      throw Error("That JSON could not be read. Compare it with the example.");
    }
    if (Array.isArray(value)) value = { cases: value };
  } else {
    value = { instructions: raw };
  }
  const parsed = fileSchema.safeParse(value);
  if (!parsed.success)
    throw Error(
      "Check the file format. Use plain instructions up to 6,000 characters or the example JSON fields. Up to 20 task and answer pairs are supported.",
    );
  const p = parsed.data;
  for (const val of Object.values(p))
    if (typeof val === "string") checkText(val);
  const prompts = [p.instructions, p.system_prompt, p.prompt].filter(Boolean);
  if (prompts.length > 1) throw Error("Use only one instructions field.");
  if (p.answer && (!p.task || p.cases))
    throw Error("Supply a task with the answer, or use the cases list.");
  const cases =
    p.cases ?? (p.task && p.answer ? [{ task: p.task, answer: p.answer }] : []);
  for (const c of cases) {
    checkText(c.task);
    checkText(c.answer);
  }
  if (!prompts.length && !cases.length)
    throw Error(
      "The file needs employee instructions or at least one task and answer pair.",
    );
  return {
    name: p.name || file.replace(/\.[^.]+$/, "").slice(0, 32),
    role: p.role || "Imported employee",
    prompt: prompts[0] || "",
    task: p.task || "",
    cases,
    required: p.required || "",
    avoid: p.avoid || "",
    maxWords: p.maxWords,
  };
}
export function importedSpec(
  name: string,
  role: string,
  prompt: string,
  task: string,
  required: string,
  avoid: string,
  maxWords?: number,
): JobSpec {
  return {
    ...blank,
    name,
    role,
    goal: prompt
      ? "Follow the imported instructions."
      : "Review supplied answers against the manager’s checks.",
    format: "Follow the original job description.",
    sample: task.slice(0, 900),
    prompt: prompt || undefined,
    required,
    avoid,
    maxWords,
  };
}
export function portable(v: JobVersion) {
  const { name, role, sample, required, avoid, maxWords } = v.spec;
  return JSON.stringify(
    {
      name,
      role,
      instructions: instructions(v),
      task: sample,
      required,
      avoid,
      maxWords,
    },
    null,
    2,
  );
}
