import type { DatabaseSync } from "node:sqlite";
import { z } from "zod";
import {
  caseSchema,
  checkText,
  hasChecks,
  instructionsLimit,
} from "./portable.ts";
import {
  instructions,
  checkDraft,
  conflict,
  type Worker,
  type Writer,
  type JobSpec,
  type DraftRun,
} from "./jobs.ts";

export type Generate = (
  instructions: string,
  request: string,
) => Promise<{ answer: string; model: string }>;
const field = (max: number, min = 1) => z.string().trim().min(min).max(max);
const spec = z.strictObject({
  name: field(32),
  role: field(56),
  goal: field(500),
  context: field(700, 0),
  tone: field(52),
  format: field(300),
  required: field(80, 0),
  avoid: field(80, 0),
  maxWords: z.int().min(1).max(300).optional(),
  sample: field(900, 0),
  prompt: field(instructionsLimit).optional(),
});
const target = { id: z.uuid(), revision: z.int().positive() };
const request = field(1200);
const input = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("get"), id: z.uuid() }),
  z.strictObject({ type: z.literal("build"), spec }),
  z.strictObject({
    type: z.literal("import"),
    spec,
    cases: z.array(caseSchema).max(20),
    task: field(1200, 0),
  }),
  z.strictObject({ type: z.literal("record"), ...target, ...caseSchema.shape }),
  z.strictObject({
    type: z.literal("retest"),
    ...target,
    cases: z.array(caseSchema).min(1).max(20),
  }),
  z.strictObject({ type: z.literal("lesson"), ...target, lesson: field(300) }),
  z.strictObject({ type: z.literal("edit"), ...target, spec }),
  z.strictObject({
    type: z.literal("restore"),
    ...target,
    version: z.int().positive(),
  }),
  z.strictObject({ type: z.literal("draft"), ...target, request }),
  z.strictObject({
    type: z.literal("coach"),
    ...target,
    lesson: field(300),
    run: z.int().nonnegative(),
  }),
]);
export function workshop(
  db: DatabaseSync,
  transaction: <T>(work: () => T) => T,
  support: () => Writer[],
) {
  db.exec(
    "CREATE TABLE IF NOT EXISTS writers (id TEXT PRIMARY KEY, data TEXT NOT NULL)",
  );
  function get(id: string) {
    const r = db.prepare("SELECT data FROM writers WHERE id=?").get(id);
    if (!r) throw Error("Choose an existing draft employee.");
    return JSON.parse(String(r.data)) as Worker;
  }
  function list() {
    return db
      .prepare(
        "SELECT id, json_extract(data,'$.versions[#-1].spec.name') AS name, json_extract(data,'$.versions[#-1].spec.role') AS role, json_extract(data,'$.origin') AS origin FROM writers ORDER BY rowid",
      )
      .all() as (Writer & { origin: Worker["origin"] | null })[];
  }
  function validate(s: JobSpec, id?: string) {
    if (conflict(s))
      throw Error("Use different required and forbidden phrases.");
    if (
      [...support(), ...list()].some(
        (p) => p.id !== id && p.name.toLowerCase() === s.name.toLowerCase(),
      )
    )
      throw Error("Use a different employee name.");
  }
  function save(w: Worker) {
    db.prepare(
      "INSERT INTO writers(id,data) VALUES (?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data",
    ).run(w.id, JSON.stringify(w));
    return w;
  }
  function fresh(p: { id: string; revision: number }) {
    const w = get(p.id);
    if (w.revision !== p.revision)
      throw Error("This employee has changed. Open it again to continue.");
    return w;
  }
  async function preview(
    w: Worker,
    task: string,
    generate: Generate,
  ): Promise<DraftRun> {
    if (w.origin === "answers")
      throw Error(
        "This employee uses actual answers. Paste a new reply to test it.",
      );
    const version = w.versions.at(-1)!;
    const job = request.parse(task);
    const prompt = instructions(version);
    if (new TextEncoder().encode(prompt + job).length > 7200)
      throw Error(
        "Use shorter instructions or a shorter task to fit the local model.",
      );
    const output = await generate(prompt, job);
    const answer = field(6000).parse(output.answer);
    return {
      version: w.versions.length,
      date: new Date().toISOString(),
      request: job,
      answer,
      model: output.model,
      issues: checkDraft(version.spec, answer),
    };
  }
  function recorded(w: Worker, c: { task: string; answer: string }): DraftRun {
    checkText(c.task);
    checkText(c.answer);
    return {
      version: w.versions.length,
      date: new Date().toISOString(),
      request: c.task,
      answer: c.answer,
      model: "Original answer",
      issues: checkDraft(w.versions.at(-1)!.spec, c.answer),
    };
  }
  async function handle(raw: unknown, generate: Generate) {
    const p = input.parse(raw);
    if (p.type === "get") return get(p.id);
    if (p.type === "import") {
      if (!hasChecks(p.spec)) throw Error("Choose at least one text check.");
      for (const value of Object.values(p.spec))
        if (typeof value === "string") checkText(value);
      checkText(p.task);
      validate(p.spec);
      if (list().length >= 30)
        throw Error("This workspace already has 30 draft employees.");
      const w: Worker = {
        id: crypto.randomUUID(),
        revision: 1,
        origin: p.cases.length ? "answers" : "instructions",
        versions: [{ spec: p.spec, lessons: [] }],
        runs: [],
      };
      if (w.origin === "answers") {
        w.runs = p.cases.map((c) => recorded(w, c));
      } else {
        if (!p.spec.prompt || !p.task)
          throw Error("Use instructions and a test task.");
        w.runs.push(await preview(w, p.task, generate));
      }
      return transaction(() => {
        validate(p.spec);
        if (list().length >= 30)
          throw Error("This workspace already has 30 draft employees.");
        return save(w);
      });
    }
    if (p.type === "build")
      return transaction(() => {
        if (list().length >= 30)
          throw Error("This workspace already has 30 draft employees.");
        validate(p.spec);
        return save({
          id: crypto.randomUUID(),
          revision: 1,
          versions: [{ spec: p.spec, lessons: [] }],
          runs: [],
        });
      });
    const w = fresh(p);
    const current = w.versions.at(-1)!;
    if (
      p.type !== "draft" &&
      p.type !== "record" &&
      p.type !== "retest" &&
      w.versions.length >= 100
    )
      throw Error("This employee already has 100 versions.");
    if (p.type === "record" || p.type === "retest") {
      if (w.origin !== "answers")
        throw Error("Choose an original answer profile.");
      const cases = p.type === "record" ? [p] : p.cases;
      if (w.runs.length + cases.length > 200)
        throw Error("This employee can store up to 200 replies.");
      if (
        p.type === "retest" &&
        cases.some((c) => !w.runs.some((r) => r.request === c.task))
      )
        throw Error(
          "Use the same tasks to retest. Add new tasks one at a time.",
        );
      w.runs.push(...cases.map((c) => recorded(w, c)));
    } else if (p.type === "lesson") {
      if (w.origin !== "answers")
        throw Error("Choose an original answer profile.");
      checkText(p.lesson);
      if (current.lessons.length >= 8)
        throw Error("This employee already has eight lessons.");
      w.versions.push({ ...current, lessons: [...current.lessons, p.lesson] });
    } else if (p.type === "restore" || p.type === "edit") {
      const v =
        p.type === "restore"
          ? w.versions[p.version - 1]
          : { ...current, spec: p.spec };
      if (!v || v === current) throw Error("Choose an earlier version.");
      if (w.origin && !hasChecks(v.spec))
        throw Error("Choose at least one text check.");
      if (w.origin === "instructions" && !v.spec.prompt)
        throw Error("Use the imported instructions or enter a replacement.");
      if (v.spec.prompt) checkText(v.spec.prompt);
      validate(v.spec, w.id);
      w.versions.push(v);
    } else {
      if (w.runs.length >= 200)
        throw Error("This employee already has 200 practice drafts.");
      if (p.type === "coach") {
        if (!w.runs[p.run]) throw Error("Choose an existing draft.");
        if (current.lessons.length >= 8)
          throw Error(
            "This role has eight lessons. Consolidate them into a new role or restore an earlier version.",
          );
        w.versions.push({
          ...current,
          lessons: [...current.lessons, p.lesson],
        });
      }
      const task = p.type === "coach" ? w.runs[p.run].request : p.request;
      // No database lock during inference. A failed retry leaves the previous version intact.
      w.runs.push(await preview(w, task, generate));
    }
    return transaction(() => {
      fresh(p);
      w.revision++;
      return save(w);
    });
  }
  return { list, get, handle, preview };
}
