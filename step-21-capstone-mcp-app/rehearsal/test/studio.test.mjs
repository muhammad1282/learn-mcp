import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { openStore } from "../src/store.ts";
import { checkDraft, templates } from "../src/jobs.ts";
import { service } from "../server.mjs";

const spec = templates.video;
test("review catches missing phrases, forbidden equipment and excessive length together", () => {
  const requirements = {
    ...spec,
    required: "Hook, window",
    avoid: "lamp, flash",
    maxWords: 5,
  };
  assert.deepEqual(
    checkDraft(requirements, "**Hook** — Get a LAMP or flash today."),
    ["Missing “window”", "Contains “lamp”", "Contains “flash”", "Over 5 words"],
  );
  assert.deepEqual(checkDraft(requirements, "Hook — Stand by the window."), []);
});
const make = { type: "build", spec };
const stub = async (system, task) => ({
  model: "test double",
  answer: system.includes("Ask a question")
    ? "Hook — Have a window?"
    : "Guaranteed light for " + task,
});
const target = ({ id, revision }) => ({ id, revision });
test("a builder can save an independent job, teach from a draft and restore with its history intact", async (t) => {
  const file = join(mkdtempSync(join(tmpdir(), "rh-builder-")), "test.sqlite");
  let s = openStore(file);
  t.after(() => s.close());
  const act = (p) => s.studio.handle(p, stub);
  const a = await act(make);
  assert.deepEqual(
    s.studio.list().map((x) => x.name),
    [spec.name],
  );
  assert.equal(s.snapshot().employee.name, "Mira");
  const run = await act({
    type: "draft",
    ...target(a),
    request: "a short video",
  });
  assert.equal(run.runs[0].issues.length, 2);
  const lesson = await act({
    type: "coach",
    ...target(run),
    lesson: "Ask a question",
    run: 0,
  });
  assert.equal(lesson.runs[1].version, 2);
  assert.deepEqual(lesson.runs[1].issues, []);
  assert.equal(lesson.runs[0].request, lesson.runs[1].request);
  s.close();
  s = openStore(file);
  assert.deepEqual(await act({ type: "get", id: a.id }), lesson);
  const edited = await act({
    type: "edit",
    ...target(lesson),
    spec: { ...spec, name: "Robin" },
  });
  assert.equal(edited.versions.at(-1).lessons[0], "Ask a question");
  const rolled = await act({ type: "restore", ...target(edited), version: 1 });
  assert.equal(rolled.versions.length, 4);
  assert.deepEqual(rolled.versions.at(-1), a.versions[0]);
  assert.equal(rolled.runs.length, 2);
  const other = await act({ type: "build", spec: templates.sales });
  assert.equal(other.runs.length, 0);
  assert.equal(other.versions[0].lessons.length, 0);
  assert.equal(s.studio.list().length, 2);
  assert.equal(s.list().length, 1);
});
test("invalid roles, duplicate names, impossible checks and attempts to override a model are rejected", async (t) => {
  const s = openStore(":memory:");
  t.after(() => s.close());
  for (const bad of [
    { name: " " },
    { name: "mIRa" },
    { avoid: "oo", required: "Hook" },
    { goal: "" },
    { role: " " },
    { format: "x".repeat(301) },
    { tools: ["send"] },
  ]) {
    await assert.rejects(
      s.studio.handle({ ...make, spec: { ...spec, ...bad } }, stub),
    );
  }
  const w = await s.studio.handle(make, stub);
  await assert.rejects(s.studio.handle(make, stub));
  await assert.rejects(
    s.studio.handle(
      { type: "draft", ...target(w), request: "task", model: "other" },
      stub,
    ),
  );
  assert.throws(() =>
    s.mutate({
      type: "create",
      name: spec.name,
      role: "Service",
      policy: s.get().policy,
    }),
  );
  assert.deepEqual(checkDraft(spec, "HOOK, no promises"), []);
});
test("model failure or a concurrent edit cannot corrupt a saved employee", async (t) => {
  const s = openStore(":memory:");
  t.after(() => s.close());
  const w = await s.studio.handle(make, stub);
  const a = await s.studio.handle(
    { type: "draft", ...target(w), request: "Example" },
    stub,
  );
  const p = { type: "coach", ...target(a), lesson: "Change it", run: 0 };
  await assert.rejects(
    s.studio.handle(p, async () => {
      throw Error("offline");
    }),
    /offline/,
  );
  assert.deepEqual(s.studio.get(w.id), a);
  await assert.rejects(
    s.studio.handle(p, async (...args) => {
      await s.studio.handle(
        { type: "edit", ...target(a), spec: { ...spec, name: "Ada" } },
        stub,
      );
      return stub(...args);
    }),
    /has changed/,
  );
  assert.equal(s.studio.get(a.id).versions.at(-1).spec.name, "Ada");
  assert.equal(s.studio.get(a.id).runs.length, 1);
});
test("web and MCP share the builder, and a one-off tool draft never changes history", async (t) => {
  const s = openStore(":memory:");
  const app = service(s, stub);
  t.after(() => app.close());
  const origin = "http://127.0.0.1:4737";
  async function send(path, payload) {
    const r = await app.route(
      new Request(origin + path, {
        method: "POST",
        headers: {
          origin,
          host: "127.0.0.1:4737",
          "content-type": "application/json",
          accept: "application/json, text/event-stream",
        },
        body: JSON.stringify(payload),
      }),
    );
    assert.equal(r.status, 200);
    const raw = await r.text();
    return JSON.parse(
      raw.startsWith("{")
        ? raw
        : raw
            .split("\n")
            .filter((l) => l.startsWith("data:"))
            .at(-1)
            .slice(5),
    );
  }
  const call = async (name, args = {}) =>
    (
      await send("/mcp", {
        jsonrpc: "2.0",
        method: "tools/call",
        id: 1,
        params: { name, arguments: args },
      })
    ).result;
  const w = await send("/api/studio", { payload: make });
  const prepared = await call("prepare_employee_task", {
    id: w.id,
    task: "Write a hook",
  });
  assert.match(prepared.structuredContent.playbook, /Video producer/);
  assert.equal(
    (
      await call("review_employee_project", {
        files: [{ name: "instructions.md", text: "always confirm bookings" }],
      })
    ).structuredContent.findings.length,
    1,
  );
  assert.equal((await call("open_employee_import"))._meta.importing, true);
  const imported = await send("/api/studio", {
    payload: {
      type: "import",
      spec: { ...spec, name: "Example" },
      task: "",
      cases: [{ task: "Test", answer: "Bad reply" }],
    },
  });
  const catalog = (await call("list_employees")).structuredContent;
  assert.equal(catalog.reviewEmployees[0].id, imported.id);
  assert.equal(catalog.draftEmployees.length, 1);
  const checked = await call("check_employee_answer", {
    id: imported.id,
    answer: "Hook for the editor",
  });
  assert.equal(checked.structuredContent.passedTextChecks, true);
  assert.equal(s.studio.get(imported.id).runs.length, 1);
  assert.equal((await call("open_employee_builder"))._meta.builder, true);
  assert.equal(
    (await call("list_employees")).structuredContent.draftEmployees[0].id,
    w.id,
  );
  const draft = await call("draft_with_employee", {
    id: w.id,
    task: "Light the room",
  });
  assert.equal(draft.structuredContent.reviewRequired, true);
  assert.match(draft.structuredContent.draft.answer, /Light the room/);
  assert.equal(s.studio.get(w.id).runs.length, 0);
  const saved = await call("rehearsal_ui", {
    operation: "studio",
    payload: { type: "draft", ...target(w), request: "Another room" },
  });
  assert.equal(saved._meta.data.runs.length, 1);
  assert.equal(
    (await call("draft_with_employee", { id: s.get().id, task: "Test" }))
      .isError,
    true,
  );
});
