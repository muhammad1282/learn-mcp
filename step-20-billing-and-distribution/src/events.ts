import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/server";
import {
  need,
  type Services,
  type Actor,
  type Db,
  type Message,
  type Session,
} from "./tenant.ts";
import type { Register } from "./register.ts";
const names = ["order.created", "sales.threshold_reached"] as const;
export async function recordEvents(
  db: Db,
  a: Actor,
  id: string,
  amount: number,
  threshold: number,
) {
  // Called while the tenant settings row is locked and the order is still uncommitted.
  async function append(eventId: string, kind: string, payload: object) {
    await db.query(
      "INSERT INTO outbox(org_id,event_id,user_id,request_id,kind,payload) VALUES($1,$2,$3,$4,$5,$6::jsonb) ON CONFLICT DO NOTHING",
      [a.orgId, eventId, a.userId, a.requestId, kind, JSON.stringify(payload)],
    );
  }
  await append("order-" + id, names[0], { order: id, amount });
  const r = (
    await db.query(
      "SELECT to_char(current_date,'YYYY-MM') AS month,COALESCE(sum(i.quantity*i.unit_price),0) AS total FROM orders o JOIN order_items i USING(org_id,order_id) WHERE o.org_id=$1 AND o.sold>=date_trunc('month',current_date) AND o.sold<date_trunc('month',current_date)+interval '1 month'",
      [a.orgId],
    )
  ).rows[0];
  if (Number(r.total) >= threshold && Number(r.total) - amount < threshold)
    await append("target-" + r.month, names[1], {
      month: r.month,
      total: Number(r.total),
      threshold,
    });
}
export async function flush(s: Session) {
  const rows = await s.io.work(
    s.a,
    async (db) =>
      (
        await db.query(
          "SELECT event_id,user_id,request_id FROM outbox WHERE org_id=$1 AND delivered=false ORDER BY created_at LIMIT 50",
          [s.a.orgId],
        )
      ).rows,
  );
  for (const row of rows)
    await s.io.emit({
      kind: "event",
      orgId: s.a.orgId,
      userId: String(row.user_id),
      requestId: String(row.request_id),
      id: String(row.event_id),
    });
}
export async function deliver(io: Services, m: Message) {
  const a = await io.ids.resolve(m);
  if (!a) return;
  await io.work(a, async (db) => {
    const params = [a.orgId, m.id];
    const row = (
      await db.query(
        "SELECT kind,delivered FROM outbox WHERE org_id=$1 AND event_id=$2 AND user_id=$3 FOR UPDATE",
        [...params, a.userId],
      )
    ).rows[0];
    if (!row || row.delivered) return;
    const subs = await db.query(
      "SELECT s.user_id FROM subscriptions s JOIN outbox o USING(org_id,kind) WHERE s.org_id=$1 AND o.event_id=$2 AND s.started<=o.created_at",
      params,
    );
    for (const sub of subs.rows) {
      const user = String(sub.user_id);
      if (await io.ids.resolve({ ...m, userId: user }))
        await db.query(
          "INSERT INTO deliveries(org_id,event_id,user_id) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING",
          [...params, user],
        );
    }
    await db.query(
      "UPDATE outbox SET delivered=true WHERE org_id=$1 AND event_id=$2",
      params,
    );
  });
}
export function events(server: McpServer, s: Session, add: Register) {
  const { a, io } = s;
  const kind = z.enum(names);
  const recent = (onlySubscribed: boolean, after: string | null = null) =>
    io.work(
      a,
      async (db) =>
        (
          await db.query(
            `SELECT o.event_id AS id,o.kind AS name,o.payload,o.created_at FROM outbox o WHERE o.org_id=$1 AND ($2::timestamptz IS NULL OR o.created_at>$2) AND ($3::boolean=false OR EXISTS (SELECT 1 FROM deliveries d WHERE d.org_id=$1 AND d.user_id=$4 AND d.event_id=o.event_id)) ORDER BY o.created_at DESC,o.event_id LIMIT 30`,
            [a.orgId, after, onlySubscribed, a.userId],
          )
        ).rows,
    );
  add(
    "list_recent_events",
    "Show recent company orders and threshold alerts. Check the sales dashboard before starting any report.",
    {},
    async () => ({ rows: await recent(false) }),
  );
  add(
    "watch_sales",
    "Subscribe or unsubscribe to in-app alerts for this company. No webhooks.",
    { kind, watch: z.boolean() },
    async (p) => {
      await io.work(a, (db) =>
        db.query(
          p.watch
            ? "INSERT INTO subscriptions(org_id,user_id,kind) VALUES($1,$2,$3) ON CONFLICT DO NOTHING"
            : "DELETE FROM subscriptions WHERE org_id=$1 AND user_id=$2 AND kind=$3",
          [a.orgId, a.userId, p.kind],
        ),
      );
      return { watching: p.watch };
    },
    { write: true },
  );
  add(
    "my_alerts",
    "Read alerts delivered to your personal subscriptions.",
    {},
    async () => ({ rows: await recent(true) }),
  );
  server.server.registerCapabilities({
    extensions: { "io.modelcontextprotocol/events": {} },
  });
  const result = z.looseObject({});
  server.server.setRequestHandler(
    "events/list",
    { params: z.object({}), result },
    async () => ({
      events: names.map((name) => ({
        name,
        description:
          name === names[0]
            ? "A recorded order and amount"
            : "Monthly target crossed",
        inputSchema: { type: "object", properties: {} },
        payloadSchema: { type: "object" },
        delivery: ["poll"],
      })),
    }),
  );
  server.server.setRequestHandler(
    "events/poll",
    {
      params: z.object({ name: kind, cursor: z.iso.datetime().optional() }),
      result,
    },
    async (p) => ({
      events: (await recent(false, p.cursor ?? null)).filter(
        (r) => r.name === p.name,
      ),
      pollIntervalMs: 5000,
    }),
  );
}
