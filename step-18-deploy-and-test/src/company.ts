import { z } from "zod";
import { admin, tenantKey, need, type Session, type Row } from "./tenant.ts";
import type { Register } from "./register.ts";
export async function settings({ a, io }: Session) {
  const k = tenantKey(a, "settings");
  const raw = await io.kv.get(k);
  if (raw) return JSON.parse(raw) as Row;
  const row = await io.work(
    a,
    async (db) =>
      (
        await db.query(
          "SELECT currency,fiscal_start,threshold,playbook FROM settings WHERE org_id=$1",
          [a.orgId],
        )
      ).rows[0],
  );
  need(row, "Company has no settings. Run the seed script first.");
  await io.kv.put(k, JSON.stringify(row));
  return row;
}
export function company(s: Session, add: Register) {
  const { a, io } = s;
  add(
    "list_my_companies",
    "Show companies you belong to. Reconnect to choose a different company.",
    {},
    async () => ({
      companies: await io.ids.companies(a.userId),
      instruction: "Reconnect to change the active company.",
    }),
  );
  add(
    "get_company_settings",
    "Show currency, fiscal year start and sales threshold for this company.",
    {},
    () => settings(s),
  );
  add(
    "update_company_settings",
    "Admin only. Set display currency, fiscal start month and monthly sales alert amount. No currency conversion.",
    {
      currency: z.enum(["USD", "PKR", "GBP", "EUR"]),
      fiscalStart: z.int().min(1).max(12),
      threshold: z.number().positive().max(1e9),
    },
    async (p) => {
      admin(a);
      await io.work(a, (db) =>
        db.query(
          "UPDATE settings SET currency=$2,fiscal_start=$3,threshold=$4 WHERE org_id=$1",
          [a.orgId, p.currency, p.fiscalStart, p.threshold],
        ),
      );
      await io.kv.delete(tenantKey(a, "settings"));
      return settings(s);
    },
    { write: true },
  );
  add(
    "invite_member",
    "Admin only. Create a one-day staff invitation. The verified user accepts on the company picker. No email is sent.",
    { email: z.email().max(180) },
    async (p) => {
      await io.ids.invite(a, p.email);
      return { status: "invited", url: io.site + "/choose" };
    },
    { write: true },
  );
  add(
    "remove_member",
    "Remove a regular member by membership ID from list_company_members. Admin confirmation required.",
    { membership: z.string().min(1).max(100) },
    async (p) => {
      await io.ids.remove(a, p.membership);
      return { status: "removed" };
    },
    { write: true, destructive: true },
  );
}
