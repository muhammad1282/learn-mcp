import { test } from "node:test";
import assert from "node:assert/strict";
import { openStore } from "../src/store.ts";
import { checkDraft, instructions } from "../src/jobs.ts";
import {
  parseUpload,
  importedSpec,
  exampleImport,
  portable,
} from "../src/portable.ts";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const stub = async () => {
  throw Error("Original answers should not call a model.");
};
const base = importedSpec(
  "Lina",
  "Booking assistant",
  exampleImport.instructions,
  "",
  "time zone",
  "booked, confirmed",
  45,
);
const cases = [
  { task: "Can I meet today?", answer: "Confirmed!" },
  { task: "Is noon fine?", answer: "What is your time zone?" },
];
const payload = { type: "import", spec: base, cases, task: "" };
const fresh = (w) => ({ id: w.id, revision: w.revision });
function store(t) {
  const s = openStore(":memory:");
  t.after(() => s.close());
  return s.studio;
}
test("valid imports accept plain text, UTF-8 Markdown, a task list and a portable playbook", () => {
  assert.equal(parseUpload("Help me plan a shoot.", "Ava.txt").name, "Ava");
  assert.equal(parseUpload("سلام", "guide.md").prompt, "سلام");
  assert.deepEqual(
    parseUpload(JSON.stringify(cases), "cases.json").cases,
    cases,
  );
  const v = { spec: base, lessons: ["Use simple language."] };
  const raw = portable(v),
    file = parseUpload(raw, "rehearsal.json");
  assert.equal(file.prompt, instructions(v));
  assert.equal(file.required, "time zone");
  assert.ok(!raw.includes("runs"));
});
test("imports reject untrusted formats, excessive input and credential-shaped content", () => {
  for (const [raw, name] of [
    ["print(1)", "bot.py"],
    ["", "empty.txt"],
    ["bad json", "bad.json"],
    ["abc\x00def", "agent.txt"],
    ["x".repeat(6001), "long.md"],
    ["x".repeat(66000), "big.txt"],
    [JSON.stringify({ instructions: "test", code: "print(1)" }), "bot.json"],
    ["api_key=FAKE_EXAMPLE_KEY", "bad.md"],
    [JSON.stringify({ cases: Array(21).fill(cases[0]) }), "many.json"],
  ])
    assert.throws(() => parseUpload(raw, name));
});
test("checks remain separate from the imported local prompt, including when the manager coaches", async (t) => {
  const s = store(t),
    calls = [];
  const generate = async (system, task) => {
    calls.push({ system, task });
    return {
      answer: system.includes("Say hello") ? "Hello" : "Hi",
      model: "local test",
    };
  };
  const w = await s.handle(
    {
      ...payload,
      spec: { ...base, prompt: "Write one word.", required: "Hello" },
      cases: [],
      task: "Greet.",
    },
    generate,
  );
  assert.equal(calls[0].system, "Write one word.");
  assert.equal(w.origin, "instructions");
  assert.equal(w.runs[0].issues.length, 1);
  const next = await s.handle(
    { ...fresh(w), type: "coach", run: 0, lesson: "Say hello" },
    generate,
  );
  assert.equal(calls[1].task, calls[0].task);
  assert.deepEqual(next.runs[1].issues, []);
  await assert.rejects(
    s.handle({ ...fresh(next), type: "record", ...cases[0] }, stub),
  );
});
test("real answers never use local inference and can be retested against the original criteria", async (t) => {
  const s = store(t);
  const w = await s.handle(payload, stub);
  assert.equal(w.origin, "answers");
  assert.deepEqual(
    w.runs.map((r) => r.issues.length),
    [2, 0],
  );
  await assert.rejects(s.preview(w, "Test", stub), /original|actual/);
  const trained = await s.handle(
    { ...fresh(w), type: "lesson", lesson: "Ask about the time zone first." },
    stub,
  );
  assert.equal(trained.versions.length, 2);
  assert.equal(trained.runs.length, 2);
  const p = { ...fresh(trained), type: "retest" };
  await assert.rejects(
    s.handle({ ...p, cases: [{ ...cases[0], task: "Unrelated" }] }, stub),
  );
  const checked = await s.handle(
    { ...p, cases: [{ ...cases[0], answer: "Your time zone?" }] },
    stub,
  );
  assert.equal(checked.runs.at(-1).issues.length, 0);
  assert.equal(checked.runs[0].issues.length, 2);
  assert.equal(checked.runs.at(-1).version, 2);
  await assert.rejects(s.handle({ ...p, cases }, stub), /changed/);
});
test("no profile is stored after a failed local model run or incomplete review checklist", async (t) => {
  const s = store(t);
  await assert.rejects(s.handle({ ...payload, task: "test", cases: [] }, stub));
  await assert.rejects(
    s.handle(
      {
        ...payload,
        spec: { ...base, required: "", avoid: "", maxWords: undefined },
      },
      stub,
    ),
  );
  assert.equal(s.list().length, 0);
});
const python = spawnSync("python", ["--version"], { encoding: "utf8" });
test(
  "the Python runner executes trusted sync and async fixtures, saves fresh files and retests with optional coaching",
  { skip: python.status !== 0 },
  () => {
    const dir = mkdtempSync(join(tmpdir(), "rehearsal-py-"));
    const source = readFileSync(
      new URL("../src/rehearsal_test.py", import.meta.url),
      "utf8",
    );
    const data = {
      name: "Sam",
      role: "Demo",
      tasks: ["Please book a call for علی."],
      required: "time zone",
      avoid: "confirmed",
      lessons: ["Ask for the time zone."],
    };
    const packed = Buffer.from(JSON.stringify(data)).toString("base64");
    writeFileSync(
      join(dir, "rehearsal_test.py"),
      source.replace('PACKED = ""', 'PACKED = "' + packed + '"'),
    );
    const agent =
      'def reply(task):\n    return "Your time zone?" if "Manager guidance" in task else "Confirmed!"\n\nasync def chat(task):\n    return reply(task)\n';
    writeFileSync(join(dir, "agent.py"), agent);
    for (const [i, args] of [
      ["agent:reply"],
      ["agent:chat", "--with-feedback"],
    ].entries()) {
      const proc = spawnSync("python", ["-B", "rehearsal_test.py", ...args], {
        encoding: "utf8",
        cwd: dir,
        timeout: 12000,
      });
      assert.equal(proc.status, 0, proc.stderr);
      const item = parseUpload(
        readFileSync(
          join(dir, "rehearsal-results" + (i ? "-1" : "") + ".json"),
          "utf8",
        ),
        "reply.json",
      );
      assert.equal(item.cases[0].task, data.tasks[0]);
      assert.equal(checkDraft(base, item.cases[0].answer).length, i ? 0 : 2);
    }
    assert.equal(readFileSync(join(dir, "agent.py"), "utf8"), agent);
  },
);
