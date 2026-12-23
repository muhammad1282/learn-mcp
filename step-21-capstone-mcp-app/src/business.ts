import { z } from "zod";
export type Actor = { tenant: string; user: string; role: "manager" | "staff" };
export function member(rows: Record<string, string>[]): Actor | null {
  const r = rows[0];
  if (
    rows.length !== 1 ||
    !r?.tenant ||
    !r.user ||
    !["manager", "staff"].includes(r.role)
  )
    return null;
  return { tenant: r.tenant, user: r.user, role: r.role as Actor["role"] };
}
const field = (max: number) => z.string().trim().min(1).max(max);
const phrase = z.string().trim().max(100);
export const input = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("list") }),
  z.strictObject({
    action: z.literal("create"),
    name: field(54),
    instructions: field(1600),
    required: field(100),
    forbidden: phrase,
  }),
  z.strictObject({
    action: z.literal("teach"),
    id: z.uuid(),
    guidance: field(600),
  }),
  z.strictObject({
    action: z.literal("check"),
    id: z.uuid(),
    answer: field(4000),
  }),
]);
export type DB = {
  query: (sql: string, args?: any[]) => Promise<{ rows: any[] }>;
};
export async function run(db: DB, a: Actor, raw: unknown) {
  const x = input.parse(raw);
  if (x.action === "teach" || x.action === "create") {
    if (a.role !== "manager") throw Error("Manager required");
    if (
      x.action === "create" &&
      x.forbidden &&
      x.required.toLowerCase().includes(x.forbidden.toLowerCase())
    )
      throw Error("Contradictory criteria");
  }
  await db.query("BEGIN");
  try {
    await db.query("SET LOCAL ROLE rehearsal_app");
    await db.query("SELECT set_config('app.tenant',$1,true)", [a.tenant]);
    if (x.action === "create")
      await db.query(
        "INSERT INTO rehearsal.employee VALUES ($1,$2,$3,$4,$5,$6)",
        [
          a.tenant,
          crypto.randomUUID(),
          x.name,
          x.instructions,
          x.required,
          x.forbidden,
        ],
      );
    if (x.action === "teach")
      await db.query(
        "INSERT INTO rehearsal.lesson(tenant,employee,id,author,guidance) VALUES ($1,$2,$3,$4,$5)",
        [a.tenant, x.id, crypto.randomUUID(), a.user, x.guidance],
      );
    const { rows } = await db.query(
      "SELECT e.id,e.name,e.instructions,e.required,e.forbidden,ARRAY(SELECT l.guidance FROM rehearsal.lesson l WHERE l.tenant=e.tenant AND l.employee=e.id ORDER BY l.created,l.id) AS lessons FROM rehearsal.employee e WHERE e.tenant=$1 ORDER BY e.name",
      [a.tenant],
    );
    let issues: string[] | undefined;
    if (x.action === "check") {
      const e = rows.find((r) => r.id === x.id);
      if (!e) throw Error("Unknown employee");
      issues = [];
      const text = x.answer.toLowerCase();
      if (!text.includes(e.required.toLowerCase()))
        issues.push("Missing " + e.required);
      if (e.forbidden && text.includes(e.forbidden.toLowerCase()))
        issues.push("Contains " + e.forbidden);
    }
    await db.query("COMMIT");
    return { employees: rows, role: a.role, issues };
  } catch (e) {
    await db.query("ROLLBACK");
    throw e;
  }
}
