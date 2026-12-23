import { z } from "zod";
import {
  need,
  admin,
  tenantKey,
  type Actor,
  type Session,
  type Services,
} from "./tenant.ts";
import type { Register } from "./register.ts";
export const plans = { starter: 100, team: 2500, scale: 15000 };
const plan = z.enum(["starter", "team", "scale"]);
export async function readPlan(io: Services, a: Actor) {
  const r = await io.work(
    a,
    async (db) =>
      (
        await db.query("SELECT plan,active FROM plans WHERE org_id=$1", [
          a.orgId,
        ])
      ).rows[0],
  );
  return {
    plan: plan.parse(r?.plan ?? "starter"),
    active: r?.active !== false,
  };
}
export const paidForWork = async (io: Services, a: Actor) =>
  (await readPlan(io, a)).active;
export async function reserve({ io, a }: Session, cost: number) {
  const info = await readPlan(io, a),
    max = plans[info.plan];
  const usage = await io
    .state(tenantKey(a))
    .consume(
      max,
      info.active ? cost : 0,
      "month-" + new Date().toISOString().slice(0, 7),
    );
  need(
    !cost || (usage.ok && info.active),
    io.listed
      ? "Usage unavailable. Contact your administrator."
      : "Usage unavailable. An admin can open " +
          io.site +
          "/plans to review test upgrades.",
  );
  return { ...info, ...usage, max };
}
export function billing(s: Session, add: Register) {
  if (s.io.listed) return;
  add(
    "get_my_plan",
    "Show the company's test plan and remaining monthly units.",
    {},
    () => reserve(s, 0),
    { screen: "plan" },
  );
  add(
    "upgrade_plan",
    "Admin only. Open an external Stripe test-mode checkout. Never ask for payment details in chat.",
    { plan },
    async (p) => {
      const { a, io } = s;
      admin(a);
      const session = await io.checkout(a, p.plan);
      await io.work(a, (db) =>
        db.query(
          "INSERT INTO checkout_sessions(org_id,session_id,plan) VALUES ($1,$2,$3)",
          [a.orgId, session.id, p.plan],
        ),
      );
      await io.billLookup(session.id, a.orgId);
      return {
        url: session.url,
        session: session.id,
        status: "Waiting for verified webhook",
      };
    },
    { write: true, external: true },
  );
}
export const eventSchema = z.object({
  id: z.string(),
  created: z.int(),
  livemode: z.literal(false),
  type: z.enum(["checkout.session.completed", "customer.subscription.deleted"]),
  data: z.object({
    object: z.object({
      id: z.string(),
      subscription: z.string().optional(),
      payment_status: z.string().optional(),
    }),
  }),
});
export async function applyEvent(
  io: Services,
  event: z.infer<typeof eventSchema>,
  route: (org: string) => Promise<Actor>,
) {
  const obj = event.data.object,
    enabled = event.type === "checkout.session.completed";
  if (enabled)
    need(
      obj.payment_status === "paid" && obj.subscription,
      "Only paid test checkouts can activate access.",
    );
  const org = await io.billLookup(obj.id);
  need(org, "Unknown checkout or subscription.");
  const a = await route(org);
  need(a.orgId === org);
  const sub = enabled ? obj.subscription! : obj.id;
  const result = await io.work(a, async (db) => {
    const info = enabled
      ? (
          await db.query(
            "SELECT plan FROM checkout_sessions WHERE org_id=$1 AND session_id=$2",
            [org, obj.id],
          )
        ).rows[0]
      : { plan: "starter" };
    need(info);
    const claim = await db.query(
      "INSERT INTO payment_events(org_id,event_id) VALUES($1,$2) ON CONFLICT DO NOTHING RETURNING event_id",
      [org, event.id],
    );
    if (!claim.rows.length) return false;
    const row = await db.query(
      `INSERT INTO plans(org_id,plan,changed,sub,active) VALUES($1,$2,$3,$4,$5)
   ON CONFLICT(org_id) DO UPDATE SET plan=excluded.plan,changed=excluded.changed,sub=excluded.sub,active=excluded.active
   WHERE plans.org_id=$1 AND (plans.changed<excluded.changed OR (plans.changed=excluded.changed AND NOT excluded.active)) AND (excluded.active OR plans.sub=excluded.sub) RETURNING plan`,
      [org, info.plan, event.created, sub, enabled],
    );
    return !!row.rows.length;
  });
  if (enabled) await io.billLookup(sub, org);
  return result;
}
