import { z } from "zod";
import {
  admin,
  need,
  envelope,
  type Actor,
  type Message,
  type Services,
  type Session,
  type Row,
} from "./tenant.ts";
import type { Register } from "./register.ts";
import { paidForWork } from "./billing.ts";
const date = z.int().min(2000).max(2100);
export const runInput = { run: z.uuid() };
export async function status({ a, io }: Session, id: string, asAdmin = false) {
  return io.work(a, async (db) => {
    const row = (
      await db.query(
        "SELECT run_id AS id,owner_id,start_year,end_year,status,progress,reason,summary,approver FROM reports WHERE org_id=$1 AND run_id=$2 AND (owner_id=$3 OR $4::boolean)",
        [a.orgId, id, a.userId, asAdmin && a.role === "admin"],
      )
    ).rows[0];
    need(row);
    return row;
  });
}
export async function update(
  s: Session,
  id: string,
  from: string,
  to: string,
  reason: string | null = null,
) {
  return s.io.work(
    s.a,
    async (db) =>
      (
        await db.query(
          "UPDATE reports SET status=$4,reason=$5 WHERE org_id=$1 AND run_id=$2 AND status=$3 RETURNING run_id",
          [s.a.orgId, id, from, to, reason],
        )
      ).rows.length,
  );
}
export async function start(s: Session, startYear: number, endYear: number) {
  const { a, io } = s;
  need(
    endYear >= startYear && endYear - startYear < 5,
    "Choose up to five consecutive years.",
  );
  const id = crypto.randomUUID(),
    state = endYear === startYear ? "queued" : "input_required";
  await io.work(a, (db) =>
    db.query(
      "INSERT INTO reports(org_id,run_id,owner_id,start_year,end_year,status) VALUES($1,$2,$3,$4,$5,$6)",
      [a.orgId, id, a.userId, startYear, endYear, state],
    ),
  );
  try {
    await io.emit({ ...envelope(a), kind: "report", id });
  } catch {
    await update(s, id, state, "failed", "Could not start the workflow.");
    throw new Error();
  }
  return { id, taskId: id, status: state, years: endYear - startYear + 1 };
}
export async function processReport(io: Services, msg: Message) {
  const actor = await io.ids.resolve(msg);
  const a: Actor = actor ?? {
    ...msg,
    tier: msg.orgId === "summit" ? "dedicated" : "shared",
    role: "member",
    scopes: [],
  };
  const s = { a, io },
    id = msg.id;
  const row = await status(s, id);
  if (
    !["input_required", "queued", "approved", "waiting"].includes(
      String(row.status),
    )
  )
    return;
  let allowed = !!actor;
  allowed = allowed && (await paidForWork(io, a));
  if (!allowed) {
    await update(
      s,
      id,
      String(row.status),
      "cancelled",
      "Starter access or plan changed.",
    );
    return;
  }
  if (row.status === "approved") {
    const approver = await io.ids.resolve({
      ...msg,
      userId: String(row.approver),
    });
    if (approver?.role !== "admin") {
      await update(
        s,
        id,
        "approved",
        "refused",
        "Approver no longer an admin.",
      );
      return;
    }
    await io.work(a, (db) =>
      db.query(
        "UPDATE reports SET status='published',progress=100 WHERE org_id=$1 AND run_id=$2 AND status='approved'",
        [a.orgId, id],
      ),
    );
    return;
  }
  if (row.status !== "queued") return;
  const totals: Record<string, Record<string, number>> = {
    months: {},
    products: {},
    customers: {},
  };
  let after = "";
  for (;;) {
    const rows = await io.work(
      a,
      async (db) =>
        (
          await db.query(
            `SELECT o.order_id||':'||i.product_id AS cursor,to_char(o.sold,'YYYY-MM') AS month,o.customer_id,i.product_id,(i.quantity*i.unit_price*100)::bigint AS cents
 FROM orders o JOIN order_items i USING(org_id,order_id) WHERE o.org_id=$1 AND extract(year FROM o.sold) BETWEEN $2 AND $3 AND (o.order_id||':'||i.product_id)>$4 ORDER BY cursor LIMIT 100`,
            [a.orgId, row.start_year, row.end_year, after],
          )
        ).rows,
    );
    for (const r of rows)
      for (const [group, key] of [
        ["months", "month"],
        ["products", "product_id"],
        ["customers", "customer_id"],
      ]) {
        const k = String(r[key]);
        totals[group][k] = (totals[group][k] ?? 0) + Number(r.cents);
      }
    if (rows.length < 100) break;
    after = String(rows.at(-1)!.cursor);
  }
  for (const group of Object.values(totals))
    for (const key of Object.keys(group)) group[key] /= 100;
  if (!(await io.ids.resolve(msg))) {
    await update(s, id, "queued", "cancelled", "Starter removed.");
    return;
  }
  await io.work(a, (db) =>
    db.query(
      "UPDATE reports SET summary=$3::jsonb,status='waiting',progress=85 WHERE org_id=$1 AND run_id=$2 AND status='queued'",
      [a.orgId, id, JSON.stringify(totals)],
    ),
  );
}
export async function respond(s: Session, id: string, accept: boolean) {
  const r = await status(s, id);
  need(
    accept
      ? r.status === "input_required"
      : ["queued", "waiting", "input_required", "approved"].includes(
          String(r.status),
        ),
    "The report is not waiting for this action.",
  );
  const live = await s.io.ids.resolve(s.a);
  const yes = accept && !!live;
  need(
    await update(
      s,
      id,
      String(r.status),
      yes ? "queued" : "cancelled",
      !live ? "Membership removed." : null,
    ),
  );
  await s.io.signal(id, yes ? "confirm" : "stop", s.a.userId);
  return { id, status: yes ? "queued" : "cancelled" };
}
export function reports(s: Session, add: Register) {
  add(
    "start_sales_report",
    "Start a single-year report in the background. Keep its run ID for progress and admin approval.",
    { year: date },
    (p) => start(s, p.year, p.year),
    { write: true, costly: true, screen: "report" },
  );
  add(
    "get_report_status",
    "Check progress or read your saved annual report. Reports require approval to publish.",
    runInput,
    async (p) => {
      const r = await status(s, p.run);
      return {
        id: p.run,
        status: r.status,
        progress: r.progress,
        reason: r.reason,
        summary: r.status === "published" ? r.summary : null,
      };
    },
    { screen: "report" },
  );
  add(
    "approve_report",
    "Admin only. Approve an awaiting sales report for publication.",
    runInput,
    async (p) => {
      admin(s.a);
      const r = await status(s, p.run, true);
      need(
        r.status === "waiting" ||
          (r.status === "approved" && r.approver === s.a.userId),
        "Wait for the review step.",
      );
      const row = await s.io.work(s.a, (db) =>
        db.query(
          "UPDATE reports SET approver=$3,status='approved' WHERE org_id=$1 AND run_id=$2 AND (status='waiting' OR (status='approved' AND approver=$3)) RETURNING run_id",
          [s.a.orgId, p.run, s.a.userId],
        ),
      );
      need(row.rows.length);
      await s.io.signal(p.run, "approve", s.a.userId);
      return { id: p.run, status: "approval received" };
    },
    { write: true, costly: true },
  );
  add(
    "generate_sales_report",
    "Start a report task for one to five years. More than a year requires input. Use the task handle to poll.",
    { startYear: date, endYear: date },
    (p) => start(s, p.startYear, p.endYear),
    { write: true, costly: true, screen: "report" },
  );
  add(
    "answer_report",
    "Confirm or decline your own multi-year report request.",
    { ...runInput, accept: z.boolean() },
    (p) => respond(s, p.run, p.accept),
    { write: true },
  );
  add(
    "cancel_report",
    "Terminate your outstanding report task by run ID.",
    runInput,
    (p) => respond(s, p.run, false),
    { write: true, destructive: true },
  );
}
