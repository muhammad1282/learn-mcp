import { useState, useRef } from "react";
import {
  ArrowRight,
  FileText,
  MessagesSquare,
  CodeXml,
  Upload,
  Download,
  ShieldCheck,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  Plus,
  X,
} from "lucide-react";
import { Dialog } from "./ui.tsx";
import { host } from "./client.ts";
import { checkDraft, conflict, type Worker, type JobSpec } from "./jobs.ts";
import {
  exampleImport,
  importedSpec,
  parseUpload,
  hasChecks,
  fileLimit,
  checkText,
  type Recorded,
} from "./portable.ts";
import runner from "./rehearsal_test.py";
type Props = {
  busy: boolean;
  error: string;
  submit: (payload: Record<string, unknown>) => Promise<Worker | null>;
};

type Mode = "instructions" | "answers" | "python";
const modeList = [
  ["instructions", FileText, "Instructions", "Try a local copy"],
  ["answers", MessagesSquare, "Original answers", "Check actual replies"],
  ["python", CodeXml, "Python agent", "Run your own code"],
] as const;
const sampleReply = {
  task: exampleImport.task,
  answer: "Your meeting is confirmed for tomorrow at 3.",
};
function identity(s: JobSpec) {
  return {
    name: s.name,
    role: s.role,
    required: s.required,
    avoid: s.avoid,
    maxWords: s.maxWords,
  };
}
function download(filename: string, value: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([value], { type: "text/plain;charset=utf-8" }),
  );
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}
function downloadKit(s: JobSpec, tasks: string[], lessons: string[] = []) {
  const data = JSON.stringify({ ...identity(s), tasks, lessons });
  const safe = btoa(
    Array.from(new TextEncoder().encode(data), (b) =>
      String.fromCharCode(b),
    ).join(""),
  );
  download(
    "rehearsal_test.py",
    runner.replace('PACKED = ""', 'PACKED = "' + safe + '"'),
  );
}
function ReviewRules({ s, set }: { s: JobSpec; set: (s: JobSpec) => void }) {
  return (
    <div className="checkFields">
      <div className="formgrid">
        <label className="field">
          Must include
          <input
            maxLength={80}
            placeholder="E.g. time zone"
            value={s.required}
            onChange={(e) => set({ ...s, required: e.target.value })}
          />
        </label>
        <label className="field">
          Must avoid
          <input
            maxLength={80}
            placeholder="E.g. confirmed, booked"
            value={s.avoid}
            onChange={(e) => set({ ...s, avoid: e.target.value })}
          />
        </label>
      </div>
      <p>
        Separate phrases with commas. Checks ignore case and match parts of
        words.
      </p>
      <label className="field">
        Word limit
        <input
          type="number"
          placeholder="Optional · 1 to 300"
          min={1}
          max={300}
          value={s.maxWords ?? ""}
          onChange={(e) =>
            set({
              ...s,
              maxWords: e.target.value ? +e.target.value : undefined,
            })
          }
        />
      </label>
      {conflict(s) && (
        <div className="alertbox">
          A required phrase contains a forbidden phrase.
        </div>
      )}
    </div>
  );
}
function Identity({ s, set }: { s: JobSpec; set: (s: JobSpec) => void }) {
  return (
    <div className="formgrid">
      <label className="field">
        Employee name
        <input
          required
          maxLength={32}
          placeholder="E.g. Lina"
          value={s.name}
          onChange={(e) => set({ ...s, name: e.target.value })}
        />
      </label>
      <label className="field">
        Role
        <input
          maxLength={56}
          value={s.role}
          placeholder="E.g. Booking assistant"
          onChange={(e) => set({ ...s, role: e.target.value })}
        />
      </label>
    </div>
  );
}
function PromptBox({ s, set }: { s: JobSpec; set: (s: JobSpec) => void }) {
  return (
    <label className="field">
      Employee instructions
      <textarea
        maxLength={6000}
        value={s.prompt || ""}
        rows={5}
        placeholder="Paste the instructions that define your employee’s job…"
        onChange={(e) => set({ ...s, prompt: e.target.value })}
      />
    </label>
  );
}
function valid(s: JobSpec) {
  return (
    !!s.name.trim() &&
    hasChecks(s) &&
    !conflict(s) &&
    (s.maxWords === undefined ||
      (Number.isInteger(s.maxWords) && s.maxWords >= 1 && s.maxWords <= 300))
  );
}
export function ImportSettings({
  w,
  busy,
  submit,
  cancel,
  error,
}: Props & { w: Worker; cancel: () => void }) {
  const [s, set] = useState(w.versions.at(-1)!.spec);
  return (
    <div className="card jobDesk editImport">
      <h2>
        Edit {w.origin === "instructions" ? "local copy" : "review checks"}
      </h2>
      <Identity s={s} set={set} />
      {w.origin === "instructions" && <PromptBox s={s} set={set} />}
      <ReviewRules s={s} set={set} />
      <p>
        New checks also apply to past replies. Your external app stays
        unchanged.
      </p>
      {error && <div className="alertbox">{error}</div>}
      <div className="actions">
        <button onClick={cancel}>Cancel</button>
        <button
          className="primary"
          disabled={
            busy ||
            !valid(s) ||
            !s.role.trim() ||
            (w.origin === "instructions" && !s.prompt?.trim())
          }
          onClick={() => submit({ type: "edit", spec: s })}
        >
          Save new version
        </button>
      </div>
    </div>
  );
}
async function read(file: File) {
  if (file.size > fileLimit) throw Error("Choose a file up to 64 KB.");
  const data = new TextDecoder("utf-8", { fatal: true }).decode(
    await file.arrayBuffer(),
  );
  return parseUpload(data, file.name);
}
function PythonHelp({ feedback = false }: { feedback?: boolean }) {
  return (
    <div className="pythonHelp">
      <p>
        Save the test beside your own <code>agent.py</code>. It should expose a
        function like this.
      </p>
      <pre>{"def reply(task):\n    return my_agent.run(task)"}</pre>
      <p>
        Use your actual agent call and return plain text. Async functions work
        too. In that folder, run
      </p>
      <pre>
        python rehearsal_test.py agent:reply{feedback ? " --with-feedback" : ""}
      </pre>
      <p>
        Replace <code>agent:reply</code> with your file name without .py and
        your function. Review the generated <b>rehearsal-results.json</b> and
        upload it here.
      </p>
      <p>
        {feedback
          ? "The flag adds saved guidance to each test prompt. It leaves your Python files unchanged. "
          : ""}
        Use a test copy with external actions disabled. Your own agent may call
        paid services.
      </p>
    </div>
  );
}
const newSpec = () => importedSpec("", "Imported employee", "", "", "", "");
const emptyCase = () => ({ task: "", answer: "" });
const pythonSpec = () => ({
  ...newSpec(),
  ...identity({ ...newSpec(), ...exampleImport }),
});
const pythonCases = () => [
  { ...emptyCase(), task: exampleImport.task },
  { ...emptyCase(), task: "Can you meet on Friday at noon?" },
];
export function ImportEmployee({
  busy,
  error,
  submit,
  installed,
}: Props & { installed?: boolean }) {
  const initial = host
    ? null
    : new URLSearchParams(location.search).get("import");
  const [mode, choose] = useState<Mode>(
      initial === "python" || initial === "instructions" ? initial : "answers",
    ),
    [s, set] = useState<JobSpec>(initial === "python" ? pythonSpec : newSpec),
    [cases, change] = useState<Recorded[]>(() =>
      initial === "python" ? pythonCases() : [emptyCase()],
    ),
    [selected, pick] = useState(0),
    [issue, warn] = useState(""),
    [filename, label] = useState(""),
    [reading, wait] = useState(false),
    [dropped, drag] = useState(false),
    [used, mark] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const original = mode === "answers",
    py = mode === "python",
    c = cases[selected];
  function replace(i: number, value: Recorded) {
    change(cases.map((r, n) => (n === i ? value : r)));
  }
  function load(input: ReturnType<typeof parseUpload>, name = "") {
    choose(input.cases.length ? "answers" : "instructions");
    set(
      importedSpec(
        input.name,
        input.role,
        input.prompt,
        input.task,
        input.required,
        input.avoid,
        input.maxWords,
      ),
    );
    change(
      input.cases.length ? input.cases : [{ task: input.task, answer: "" }],
    );
    label(name);
    pick(0);
    warn("");
  }
  function select(m: Mode) {
    if (mode === m) return;
    choose(m);
    warn("");
    pick(0);
    label("");
    mark(false);
    if (m === "answers" && py) change([cases[0]]);
    if (m === "python" && !s.name && !c.task) {
      set(pythonSpec());
      change(pythonCases());
    }
  }
  function testExample() {
    if (py) {
      set(pythonSpec());
      change(pythonCases());
      pick(0);
      return;
    }
    load(
      parseUpload(
        JSON.stringify(
          original ? { ...exampleImport, ...sampleReply } : exampleImport,
        ),
      ),
      "Example",
    );
  }
  async function accept(file?: File) {
    if (!file || busy || reading) return;
    wait(true);
    warn("");
    try {
      const parsed = await read(file);
      if ((py || original) && !parsed.cases.length)
        throw Error("Choose a JSON file containing tasks and answers.");
      load(parsed, file.name);
    } catch (e) {
      warn((e as Error).message);
    } finally {
      wait(false);
    }
  }
  const tasks = cases.map((r) => r.task.trim());
  const ready =
    valid(s) &&
    !!(original
      ? cases.every((x) => x.task.trim() && x.answer.trim())
      : py
        ? tasks.every(Boolean)
        : s.prompt?.trim() && c.task.trim() && installed !== false);
  function proceed() {
    if (!ready || busy || reading) return;
    warn("");
    try {
      for (const v of Object.values(s)) if (typeof v === "string") checkText(v);
      for (const r of cases) {
        checkText(r.task);
        checkText(r.answer);
      }
      const spec = {
        ...s,
        role: s.role.trim() || "Imported employee",
        sample: c.task.slice(0, 900),
        prompt: s.prompt?.trim() || undefined,
      };
      if (py) {
        downloadKit(spec, tasks);
        mark(true);
        return;
      }
      void submit({
        type: "import",
        spec,
        cases: original ? cases : [],
        task: original ? "" : c.task,
      });
    } catch (e) {
      warn((e as Error).message);
    }
  }
  return (
    <div className="jobMax importer">
      <div className="pageTitle">
        <h1>Import &amp; test</h1>
        <div className="sub">
          Bring an employee you already use. Choose what you want to test.
        </div>
      </div>
      <div className="sourceTabs">
        {modeList.map(([id, Icon, title, detail]) => (
          <button
            key={id}
            disabled={busy || reading}
            aria-pressed={id === mode}
            onClick={() => select(id)}
          >
            <i>
              <Icon size={19} />
            </i>
            <span>
              <b>{title}</b>
              <small>{detail}</small>
            </span>
          </button>
        ))}
      </div>
      <div className="jobGrid">
        <section className="card jobDesk">
          <div className="row apart wrap">
            <h2>
              {original
                ? "Check real replies"
                : py
                  ? "Test a Python function"
                  : "Upload instructions"}
            </h2>
            <button
              className="small"
              disabled={busy || reading}
              onClick={testExample}
            >
              Use example
            </button>
          </div>
          <p className="importIntro">
            {original
              ? "Paste a task and the exact answer from your employee, or load saved results. No model runs here."
              : py
                ? "Run a test in your own Python project. Only the answers and test details come back here."
                : "Rehearsal runs these instructions on local Qwen. The original agent’s model, memory and tools stay in its own app."}
          </p>
          {py && (
            <details className="fileExample" open>
              <summary>How to run the test</summary>
              <PythonHelp />
            </details>
          )}
          <button
            className={"dropFile " + (dropped ? "over" : "")}
            disabled={busy || reading}
            onClick={() => field.current?.click()}
            onDragOver={(ev) => {
              ev.preventDefault();
              drag(true);
            }}
            onDragLeave={() => drag(false)}
            onDrop={(ev) => {
              ev.preventDefault();
              drag(false);
              void accept(ev.dataTransfer.files[0]);
            }}
          >
            <Upload size={22} />
            <b>
              {reading
                ? "Reading…"
                : py
                  ? "Upload Python results"
                  : original
                    ? "Upload answers (.json)"
                    : "Choose file or drop it here"}
            </b>
            <span>
              {filename ||
                (py || original ? "JSON" : "TXT, Markdown or JSON") +
                  " · Up to 64 KB"}
            </span>
          </button>
          <input
            ref={field}
            type="file"
            aria-label="Employee file"
            hidden
            accept={py || original ? ".json" : ".txt,.md,.json"}
            onChange={(ev) => {
              const f = ev.target.files?.[0];
              ev.target.value = "";
              void accept(f);
            }}
          />
          {issue && (
            <div className="alertbox" role="alert">
              {issue}
            </div>
          )}
          {!py && (
            <details className="fileExample">
              <summary>View JSON format</summary>
              <pre>
                {JSON.stringify(
                  original
                    ? { ...exampleImport, cases: [sampleReply] }
                    : exampleImport,
                  null,
                  2,
                )}
              </pre>
              {!host && (
                <button
                  className="small"
                  onClick={() =>
                    download(
                      "example.json",
                      JSON.stringify(
                        original
                          ? { ...exampleImport, cases: [sampleReply] }
                          : exampleImport,
                        null,
                        2,
                      ),
                    )
                  }
                >
                  Download example
                </button>
              )}
            </details>
          )}
          <Identity s={s} set={set} />
          {!original && !py && <PromptBox s={s} set={set} />}
          {original && s.prompt && (
            <details className="fileExample">
              <summary>Included instructions</summary>
              <p>{s.prompt}</p>
            </details>
          )}
          {original && cases.length > 1 && (
            <label className="field">
              Review imported answers
              <select
                value={selected}
                onChange={(ev) => pick(+ev.target.value)}
              >
                {cases.map((x, i) => (
                  <option key={i} value={i}>
                    {i + 1}. {x.task.slice(0, 50)}
                  </option>
                ))}
              </select>
            </label>
          )}
          {py ? (
            <>
              <p>
                Replace these example questions with tasks you want your agent
                to handle.
              </p>
              {cases.map((r, i) => (
                <label key={i} className="field">
                  Test task {i + 1}
                  <span className="row">
                    <input
                      value={r.task}
                      maxLength={1200}
                      onChange={(ev) =>
                        replace(i, { ...r, task: ev.target.value })
                      }
                    />
                    {cases.length > 1 && (
                      <button
                        aria-label={"Remove task " + (i + 1)}
                        className="small"
                        onClick={() => {
                          change(cases.filter((_, n) => n !== i));
                          pick(0);
                        }}
                      >
                        <X />
                      </button>
                    )}
                  </span>
                </label>
              ))}
              <button
                className="small"
                disabled={cases.length >= 20}
                onClick={() => change([...cases, emptyCase()])}
              >
                <Plus />
                Add task
              </button>
            </>
          ) : (
            <>
              <label className="field">
                {original ? "Original task" : "Test task"}
                <textarea
                  value={c.task}
                  maxLength={1200}
                  rows={2}
                  placeholder="What would you ask this employee?"
                  onChange={(ev) =>
                    replace(selected, { ...c, task: ev.target.value })
                  }
                />
              </label>
              {original && (
                <label className="field">
                  Original answer
                  <textarea
                    value={c.answer}
                    maxLength={6000}
                    rows={4}
                    placeholder="Paste the unedited answer here…"
                    onChange={(ev) =>
                      replace(selected, { ...c, answer: ev.target.value })
                    }
                  />
                </label>
              )}
            </>
          )}
        </section>
        <aside className="card jobSide">
          <h2>What counts as correct?</h2>
          <p>
            Add at least one check. You still decide whether the work is
            accurate and useful.
          </p>
          <ReviewRules s={s} set={set} />
          {!original && !py && installed === false && (
            <div className="alertbox">
              Local Qwen isn’t available. Use Original answers to test without
              it.
            </div>
          )}
          {error && (
            <div className="alertbox" role="alert">
              {error}
            </div>
          )}
          <button
            className="primary runImport"
            disabled={busy || reading || !ready || (py && !!host)}
            onClick={proceed}
          >
            {busy ? (
              <LoaderCircle className="spin" />
            ) : py ? (
              <Download />
            ) : (
              <ArrowRight />
            )}
            {busy
              ? "Testing…"
              : py
                ? "Download Python test"
                : original
                  ? "Import & check " +
                    cases.length +
                    (cases.length === 1 ? " reply" : " replies")
                  : "Import & run test"}
          </button>
          {used && py && (
            <p role="status">
              Use the downloaded file in your project. Come back here to upload
              the results.
            </p>
          )}
          {py && host && <p>Download the Python file in the local browser.</p>}
          <div className="jobFoot">
            <ShieldCheck size={16} />
            {host ? "Your host can see the data." : "Saved on this PC."} Use
            fictional data without credentials or private information.
          </div>
        </aside>
      </div>
    </div>
  );
}
export function ImportStats({ w }: { w: Worker }) {
  const s = w.versions.at(-1)!.spec;
  const latest = [...new Map(w.runs.map((r) => [r.request, r])).values()];
  const fails = latest.filter((r) => checkDraft(s, r.answer).length > 0);
  return (
    <section className="importScore">
      {fails.length ? <AlertCircle size={21} /> : <CheckCircle2 size={21} />}
      <div className="grow">
        <b>
          {latest.length - fails.length} of {latest.length} tasks passed current
          text checks
        </b>
        <p>
          {w.origin === "answers"
            ? "Original answers · Only the most recent answer per task counts."
            : "Local Qwen copy · Your original model and tools were not tested."}{" "}
          Review the content yourself.
        </p>
      </div>
    </section>
  );
}
export function Retest({
  w,
  send,
  busy,
}: {
  w: Worker;
  send: (p: Record<string, unknown>) => Promise<void>;
  busy: boolean;
}) {
  const [visible, show] = useState(false),
    [issue, warn] = useState(""),
    [cases, change] = useState<Recorded[]>([]);
  const v = w.versions.at(-1)!;
  const tasks = [...new Set(w.runs.map((r) => r.request))];
  const input = useRef<HTMLInputElement>(null);
  const [from, select] = useState(0);
  async function review(f?: File) {
    if (!f) return;
    warn("");
    change([]);
    try {
      const data = await read(f);
      if (!data.cases.length || data.cases.some((c) => !tasks.includes(c.task)))
        throw Error("Upload replies to these same questions.");
      change(data.cases);
    } catch (e) {
      warn((e as Error).message);
    }
  }
  return (
    <>
      <button
        className="small"
        disabled={busy}
        onClick={() => {
          show(true);
          warn("");
          change([]);
        }}
      >
        Retest with Python
      </button>
      {visible && (
        <Dialog title="Retest with Python" wide close={() => show(false)}>
          <p>
            Rerun the same tasks. Use a new test folder or replace your previous
            test file with this download.
          </p>
          {tasks.length > 20 && (
            <label className="field">
              Task range
              <select value={from} onChange={(e) => select(+e.target.value)}>
                {Array.from(
                  { length: Math.ceil(tasks.length / 20) },
                  (_, i) => (
                    <option key={i} value={i * 20}>
                      {i * 20 + 1} – {Math.min(i * 20 + 20, tasks.length)}
                    </option>
                  ),
                )}
              </select>
            </label>
          )}
          {!host && (
            <button
              className="small"
              onClick={() =>
                downloadKit(v.spec, tasks.slice(from, from + 20), v.lessons)
              }
            >
              <Download />
              Download retest
            </button>
          )}
          <PythonHelp feedback={v.lessons.length > 0} />
          <input
            ref={input}
            type="file"
            hidden
            accept=".json"
            aria-label="Retest file"
            onChange={(ev) => {
              void review(ev.target.files?.[0]);
              ev.target.value = "";
            }}
          />
          <button onClick={() => input.current?.click()}>
            <Upload />
            Choose results JSON
          </button>
          {!!cases.length && (
            <div className="jobRule">
              <b>
                {cases.length} answers for {v.spec.name}
              </b>
              {cases.map((x, i) => (
                <details key={i}>
                  <summary>{x.task}</summary>
                  <p>{x.answer}</p>
                </details>
              ))}
            </div>
          )}
          {issue && <p className="alertbox">{issue}</p>}
          <div className="actions">
            <button onClick={() => show(false)}>Cancel</button>
            <button
              className="primary"
              disabled={!cases.length || busy}
              onClick={() => {
                void send({ type: "retest", cases });
                show(false);
              }}
            >
              Check results
            </button>
          </div>
        </Dialog>
      )}
    </>
  );
}
