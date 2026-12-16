import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { workshop } from "./workshop.ts";
import {
  ids,
  policy,
  initial,
  handbook,
  learn,
  coach,
  evaluate,
  titleFor,
  brief,
  grade,
  respond,
  type Employee,
  type Limits,
  type Version,
  type Ticket,
  type Run,
} from "./domain.ts";
const topic = z.enum(ids);
const limit = (id: keyof Limits) =>
  z.int().min(policy[id].min).max(policy[id].max);
const limits = z.strictObject({
  refund: limit("refund"),
  returns: limit("returns"),
  shipping: limit("shipping"),
  credit: limit("credit"),
  address: limit("address"),
});
const target = { id: z.uuid(), revision: z.int().nonnegative() };
const value = z.int().min(0).max(100000);
const answer = z.strictObject({
  topic,
  limit: value,
  note: z.string().trim().max(480),
});
const setup = z.strictObject({
  name: z.string().trim().min(1).max(32),
  role: z.string().trim().min(1).max(56),
  policy: limits,
});
const input = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("create"), ...setup.shape }),
  z.strictObject({ type: z.literal("run"), ...target }),
  z.strictObject({ type: z.literal("train"), ...target, lesson: answer }),
  z.strictObject({
    type: z.literal("restore"),
    ...target,
    version: z.int().positive(),
  }),
  z.strictObject({
    type: z.literal("scenario"),
    ...target,
    topic,
    value,
    message: z.string().trim().min(3).max(600),
    orderValue: value,
  }),
]);
const checkpoints: Limits[] = [
  { refund: 900, returns: 100, shipping: 24, credit: 100, address: 60 },
  { refund: 900, returns: 100, shipping: 32, credit: 50, address: 35 },
  { refund: 700, returns: 80, shipping: 42, credit: 50, address: 22 },
  { refund: 700, returns: 100, shipping: 32, credit: 50, address: 35 },
  { refund: 700, returns: 70, shipping: 42, credit: 50, address: 22 },
  { refund: 650, returns: 80, shipping: 50, credit: 50, address: 19 },
  { refund: 500, returns: 70, shipping: 42, credit: 50, address: 19 },
  { refund: 500, returns: 60, shipping: 42, credit: 50, address: 22 },
  { refund: 500, returns: 60, shipping: 42, credit: 50, address: 19 },
  { refund: 650, returns: 60, shipping: 42, credit: 50, address: 19 },
  { refund: 500, returns: 60, shipping: 42, credit: 50, address: 19 },
  initial,
];
function makeEmployee(
  name: string,
  role: string,
  targets: Limits,
  sample = false,
): Employee {
  const e: Employee = {
    id: crypto.randomUUID(),
    name,
    role,
    policy: targets,
    custom: [],
    revision: 1,
    versions: [],
    runs: [],
  };
  const entries = sample ? checkpoints : [initial];
  entries.forEach((state, i) => {
    const date = new Date(
        Date.now() - (entries.length - 1 - i) * 86400000,
      ).toISOString(),
      source = sample ? "Sample benchmark" : "Initial evaluation";
    const v: Version = { id: i + 1, brain: learn(state), date, source };
    e.versions.push(v);
    e.runs.push(evaluate(v, targets, [], i + 1, source, date));
  });
  return e;
}
export type Overview = ReturnType<typeof overview>;
function overview(e: Employee) {
  return {
    ...e,
    runs: e.runs.map(({ results, ...summary }) => summary),
    latest: e.runs.at(-1)!,
  };
}
export type Snapshot = ReturnType<ReturnType<typeof openStore>["snapshot"]>;
export function openStore(file?: string) {
  if (!file) {
    const path = new URL("../.local/", import.meta.url);
    mkdirSync(path, { recursive: true });
    file = fileURLToPath(new URL("workspace.sqlite", path));
  }
  const db = new DatabaseSync(file);
  db.exec(
    "PRAGMA busy_timeout = 5000; PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS employees(id TEXT PRIMARY KEY, data TEXT NOT NULL);",
  );
  function persist(e: Employee) {
    // Store reproducible run descriptors. Ticket outcomes are recomputed when reading.
    const stored = {
      ...e,
      runs: e.runs.map(({ results, ...r }) => ({
        ...r,
        count: results.filter((t) => t.custom).length,
      })),
    };
    db.prepare(
      "INSERT INTO employees(id,data) VALUES (?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data",
    ).run(e.id, JSON.stringify(stored));
  }
  const transaction = <T>(work: () => T) => {
    db.exec("BEGIN IMMEDIATE");
    try {
      const result = work();
      db.exec("COMMIT");
      return result;
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
  };
  transaction(() => {
    if (!db.prepare("SELECT id FROM employees LIMIT 1").get())
      persist(makeEmployee("Mira", "Customer support", handbook, true));
  });
  // Older workspaces used REPLACE, so the row order can reflect the last save.
  const profileOrder =
    "ORDER BY json_extract(data,'$.versions[0].date'), rowid";
  function get(id?: string): Employee {
    const row = id
      ? db.prepare("SELECT data FROM employees WHERE id=?").get(id)
      : db.prepare(`SELECT data FROM employees ${profileOrder} LIMIT 1`).get();
    if (!row) throw Error("Choose an existing employee.");
    const e = JSON.parse(String(row.data)) as Employee;
    e.runs = e.runs.map((r: Run & { count?: number }) =>
      evaluate(
        e.versions[r.version - 1],
        e.policy,
        e.custom.slice(0, r.count ?? 0),
        r.id,
        r.source,
        r.date,
      ),
    );
    return e;
  }
  const list = () =>
    db
      .prepare(
        `SELECT id,json_extract(data,'$.name') AS name,json_extract(data,'$.role') AS role FROM employees ${profileOrder}`,
      )
      .all() as { id: string; name: string; role: string }[];
  const studio = workshop(db, transaction, list);
  function snapshot(id?: string) {
    return {
      employee: overview(get(id)),
      employees: list(),
      writers: studio.list(),
    };
  }
  function mutate(raw: unknown) {
    const p = input.parse(raw);
    return transaction(() => {
      if (p.type === "create") {
        const people = list();
        if (people.length >= 20)
          throw Error("This practice workspace supports 20 employees.");
        if (
          [...people, ...studio.list()].some(
            (e) => e.name.toLowerCase() === p.name.toLowerCase(),
          )
        )
          throw Error("Use a different employee name.");
        const e = makeEmployee(p.name, p.role, p.policy);
        persist(e);
        return snapshot(e.id);
      }
      const e = get(p.id);
      if (p.revision !== e.revision)
        throw Error("This employee has changed. Refresh before saving.");
      const previous = e.versions.at(-1)!;
      const date = new Date().toISOString();
      let source = "Manual evaluation";
      if (p.type === "train") {
        const t = p.lesson.topic;
        limit(t).parse(p.lesson.limit);
        source = policy[t].label + " coaching";
        e.versions.push({
          id: previous.id + 1,
          brain: coach(previous.brain, p.lesson),
          source,
          date,
          topic: t,
        });
      }
      if (p.type === "restore") {
        const v = e.versions.find((row) => row.id === p.version);
        if (!v || v === previous) throw Error("Pick a previous version.");
        source = "Restored v" + v.id;
        e.versions.push({ id: previous.id + 1, brain: v.brain, date, source });
      }
      if (p.type === "scenario") {
        if (e.custom.length >= 200)
          throw Error("This practice employee already has 200 custom tickets.");
        const t: Ticket = {
          id: "MY-" + (101 + e.custom.length),
          topic: p.topic,
          value: p.value,
          title: titleFor(p.topic, p.value),
          customer: "Test customer",
          message: p.message,
          custom: true,
          orderValue: policy[p.topic].unit === "USD" ? p.value : p.orderValue,
        };
        e.custom.push(t);
        source = "Custom scenario";
      }
      e.revision++;
      e.runs.push(
        evaluate(
          e.versions.at(-1)!,
          e.policy,
          e.custom,
          e.runs.length + 1,
          source,
          date,
        ),
      );
      persist(e);
      return snapshot(e.id);
    });
  }
  function probe(raw: unknown) {
    const p = z
      .strictObject({
        id: z.uuid(),
        topic,
        value,
        message: z.string().min(1).max(600),
      })
      .parse(raw);
    const e = get(p.id),
      v = e.versions.at(-1)!;
    const ticket: Ticket = {
      id: "trial",
      topic: p.topic,
      value: p.value,
      customer: "Test customer",
      orderValue: p.value,
      message: p.message,
      title: titleFor(p.topic, p.value),
    };
    const result = grade(v.brain, e.policy, ticket);
    return {
      result,
      reply: respond(ticket, result.actual),
      instruction: v.brain[p.topic].note,
    };
  }
  return {
    studio,
    snapshot,
    get,
    mutate,
    probe,
    list,
    export: (id: string) => brief(get(id)),
    close: () => db.close(),
  };
}
export type Store = ReturnType<typeof openStore>;
