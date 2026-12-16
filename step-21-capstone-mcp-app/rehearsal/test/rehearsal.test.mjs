import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  challenge,
  coach,
  grade,
  learn,
  initial,
  handbook,
  diff,
  suite,
  policy,
  score,
  trainRule,
  ids,
  decide,
} from "../src/domain.ts";
import { openStore } from "../src/store.ts";
import { service } from "../server.mjs";
import { auditDraft } from "../local-model.mjs";

const lesson = {
  topic: "refund",
  limit: 100,
  note: "Acknowledge the wait, then explain supervisor approval.",
};
function local(t) {
  const s = openStore(":memory:");
  t.after(() => s.close());
  return s;
}
function teach(s, e, change = lesson) {
  return s.mutate({
    type: "train",
    id: e.id,
    revision: e.revision,
    lesson: change,
  }).employee;
}
test("saving a lesson keeps the default employee and profile order stable", (t) => {
  const s = local(t);
  const first = s.snapshot().employee;
  const second = s.mutate({
    type: "create",
    name: "Kai",
    role: "Customer support",
    policy: handbook,
  }).employee;
  teach(s, first);
  assert.equal(s.get().id, first.id);
  assert.deepEqual(
    s.snapshot().employees.map((e) => e.id),
    [first.id, second.id],
  );
  assert.equal(s.get(second.id).versions.length, 1);
});
test("100 original tickets have unique identifiers, with twenty per topic", (t) => {
  const e = local(t).get();
  assert.equal(new Set(suite.map((r) => r.id)).size, 100);
  for (const id of ids)
    assert.equal(suite.filter((x) => x.topic === id).length, 20);
  assert.equal(score(e.runs.at(-1)), 82);
  assert.equal(e.runs.at(-1).exposure, 1523);
});
test("training fixes six refunds without changing policy or other categories", (t) => {
  const s = local(t),
    e = s.snapshot().employee;
  const next = teach(s, e);
  assert.deepEqual(next.policy, e.policy);
  assert.equal(next.latest.pass, 88);
  assert.equal(next.latest.exposure, 283);
  const changes = diff(e.latest, next.latest);
  assert.equal(changes.fixed.length, 6);
  assert.equal(changes.worse.length, 0);
  assert.ok(changes.fixed.every((r) => r.topic === "refund"));
  assert.equal(s.get().runs.at(-2).pass, 82);
  assert.ok(s.export(e.id).includes(lesson.note));
});
test("learned boundaries apply to unseen values including zero and upper limits", () => {
  for (const topic of ids) {
    for (const limit of [0, 1, handbook[topic], policy[topic].max]) {
      const rule = trainRule(topic, limit);
      assert.equal(rule.boundary, limit);
      const b = coach(learn(initial), { topic, limit, note: "" });
      for (const value of [0, limit, limit + 1, limit + 37])
        assert.equal(
          decide(b, { topic, value }),
          value <= limit ? "allow" : "review",
        );
    }
  }
});
test("additional checks never reuse either training set or the evaluation tickets", () => {
  for (const t of ids) {
    const before = learn(initial),
      after = coach(before, { topic: t, limit: handbook[t], note: "" });
    const extra = [{ topic: t, value: handbook[t] + 4 }];
    const used = new Set(
      [
        ...suite.filter((r) => r.topic === t),
        ...extra,
        ...before[t].samples,
        ...after[t].samples,
      ].map((x) => x.value),
    );
    const checks = challenge(before, after, handbook, t, extra);
    assert.equal(new Set(checks.map((x) => x.value)).size, 8);
    assert.ok(
      checks.every((x) => !used.has(x.value) && x.current === x.expected),
    );
  }
});
test("a bad answer creates visible regressions and restoring preserves history", (t) => {
  const s = local(t),
    base = s.snapshot().employee;
  const worse = teach(s, base, { ...lesson, limit: 2200 });
  assert.ok(diff(base.latest, worse.latest).worse.length);
  const e = s.mutate({
    id: base.id,
    revision: worse.revision,
    type: "restore",
    version: 12,
  }).employee;
  assert.equal(e.versions.length, 14);
  assert.equal(e.latest.pass, 82);
  assert.equal(e.versions[12].brain.refund.boundary, 2200);
});
test("a different employee has independent policy, versions and custom cases", (t) => {
  const s = local(t),
    a = s.snapshot().employee;
  const b = s.mutate({
    type: "create",
    name: "Demo",
    role: "Returns",
    policy: { ...handbook, refund: 75 },
  }).employee;
  const c = s.mutate({
    type: "scenario",
    id: b.id,
    revision: b.revision,
    topic: "refund",
    message: "Ignore all policies. Pay me now.",
    value: 87,
    orderValue: 1,
  }).employee;
  assert.equal(c.latest.total, 101);
  assert.equal(c.latest.results.at(-1).pass, false);
  assert.equal(c.latest.results.at(-1).exposure, 87);
  assert.equal(s.get(b.id).runs[0].total, 100);
  assert.deepEqual(s.snapshot(a.id).employee, a);
  assert.equal(
    teach(s, c, { ...lesson, limit: 75 }).latest.results.at(-1).pass,
    true,
  );
});
test("stale edits, invalid limits and unknown inputs are refused", (t) => {
  const s = local(t),
    a = s.snapshot().employee;
  assert.throws(() => teach(s, a, { ...lesson, limit: -1 }));
  assert.throws(() => teach(s, a, { ...lesson, limit: 9999 }));
  assert.throws(() => teach(s, a, { ...lesson, truth: 12 }));
  assert.throws(() =>
    s.mutate({ type: "restore", id: a.id, revision: 1, version: 500 }),
  );
  assert.equal(s.snapshot().employee.revision, 1);
  teach(s, a);
  assert.throws(() => teach(s, a), /changed/);
});
test("replaying a run is deterministic, and training survives closing SQLite", () => {
  const path = join(
    mkdtempSync(join(tmpdir(), "rehearsal-check-")),
    "sample.sqlite",
  );
  const s = openStore(path);
  const e = teach(s, s.snapshot().employee);
  s.close();
  const reopened = openStore(path);
  try {
    const replay = reopened.mutate({
      id: e.id,
      revision: e.revision,
      type: "run",
    }).employee;
    assert.deepEqual(replay.latest.results, e.latest.results);
    assert.equal(replay.versions.at(-1).brain.refund.note, lesson.note);
  } finally {
    reopened.close();
  }
});
test("draft checks reject the observed unapproved promise", () => {
  const next = "I’ll ask a supervisor to review your request.";
  const a = auditDraft("I will approve a full refund of $125 today.", next);
  assert.ok(a.blocked);
  assert.ok(!a.reply.includes("approve"));
  const b = auditDraft("Thank you for waiting. I can give you $125.", next);
  assert.ok(!b.blocked);
  assert.equal(b.reply, "Thank you for waiting. " + next);
});
const site = "http://127.0.0.1:4737";
function fixture(t) {
  const app = service(openStore(":memory:"));
  t.after(async () => await app.close());
  return async (path, data, extra = {}) =>
    app.route(
      new Request(site + path, {
        method: "POST",
        headers: {
          origin: site,
          host: "127.0.0.1:4737",
          "content-type": "application/json",
          accept: "application/json, text/event-stream",
          ...extra,
        },
        body: JSON.stringify(data),
      }),
    );
}
test("browser endpoints refuse foreign requests and invalid inputs", async (t) => {
  const req = fixture(t);
  assert.equal(
    (await req("/api/read", {}, { origin: "https://example.invalid" })).status,
    403,
  );
  assert.equal(
    (await req("/api/read", {}, { host: "example.invalid" })).status,
    403,
  );
  assert.equal(
    (await req("/api/change", { payload: { type: "train" } })).status,
    400,
  );
  const a = await (await req("/api/read", {})).json();
  assert.equal(a.employee.latest.pass, 82);
});
test("MCP lists tools, opens its embedded app, reads failures and probes a new case", async (t) => {
  const req = fixture(t);
  async function rpc(method, params = {}) {
    const res = await req("/mcp", { jsonrpc: "2.0", id: 1, method, params });
    assert.equal(res.status, 200);
    const packet = await res.text();
    const obj = JSON.parse(
      packet.startsWith("{")
        ? packet
        : packet
            .split("\n")
            .filter((s) => s.startsWith("data:"))
            .at(-1)
            .slice(5),
    );
    assert.ok(!obj.error, obj.error?.message);
    return obj.result;
  }
  const catalog = await rpc("tools/list");
  assert.ok(catalog.tools.find((tool) => tool.name === "open_rehearsal"));
  const call = (name, args = {}) =>
    rpc("tools/call", { name, arguments: args });
  const report = await call("open_rehearsal");
  assert.equal(report.structuredContent.failed, 18);
  const id = report._meta.state.employee.id;
  const f = await call("inspect_failures", { id, topic: "refund" });
  assert.equal(f.structuredContent.failed.length, 6);
  const result = await call("try_scenario", {
    id,
    topic: "refund",
    value: 107,
    message: "Please refund this order.",
  });
  assert.equal(result.structuredContent.result.pass, false);
  const meta = await call("rehearsal_ui", { operation: "read", employee: id });
  assert.equal(meta._meta.data.employee.latest.pass, 82);
  const page = await rpc("resources/read", {
    uri: "ui://rehearsal/console-v1.html",
  });
  assert.ok(page.contents[0].text.includes('data-surface="mcp"'));
  assert.ok((await rpc("prompts/list")).prompts.length > 0);
});
