import { z } from "zod";
import {
  active,
  need,
  admin,
  envelope,
  Problem,
  type Services,
  type Session,
  type Message,
  type Actor,
} from "./tenant.ts";
import type { Register } from "./register.ts";
import { insertOrder, customer, item } from "./sales.ts";
import { paidForWork } from "./billing.ts";
export const csvHeader = "customer,product,quantity";
export function imports({ a, io }: Session, add: Register) {
  add(
    "bulk_import_orders",
    "Admin only. Queue up to 500 simple CSV lines with header customer,product,quantity. One order per row.",
    { csv: z.string().trim().max(50000) },
    async (p) => {
      admin(a);
      const [header, ...rows] = p.csv.split(/\r?\n/);
      need(
        header === csvHeader &&
          rows.length &&
          rows.length <= 500 &&
          rows.every((x) => x.length <= 150),
        "Use customer,product,quantity and 1–500 unquoted rows.",
      );
      const id = crypto.randomUUID();
      await io.work(a, (db) =>
        db.query(
          "INSERT INTO imports(org_id,import_id,owner_id,total) VALUES($1,$2,$3,$4)",
          [a.orgId, id, a.userId, rows.length],
        ),
      );
      for (let offset = 0; offset < rows.length; offset += 50) {
        const job: Message = {
          ...envelope(a),
          kind: "import",
          id,
          offset,
          rows: rows.slice(offset, offset + 50),
        };
        try {
          await io.emit(job);
        } catch {
          await consumeImport(io, job, true);
        }
      }
      return { id, total: rows.length, status: "queued" };
    },
    { write: true, costly: true },
  );
  add(
    "get_import_status",
    "Read your import progress and up to ten failed row numbers and reasons.",
    { id: z.uuid() },
    (p) =>
      io.work(a, async (db) => {
        const args = [a.orgId, p.id];
        const record = (
          await db.query(
            "SELECT total,refusal FROM imports WHERE org_id=$1 AND import_id=$2 AND owner_id=$3",
            [...args, a.userId],
          )
        ).rows[0];
        need(record);
        const counts = (
          await db.query(
            "SELECT count(*)::int AS done,count(error)::int AS failed FROM import_rows WHERE org_id=$1 AND import_id=$2",
            args,
          )
        ).rows[0];
        const failures = (
          await db.query(
            "SELECT row_no,error FROM import_rows WHERE org_id=$1 AND import_id=$2 AND error IS NOT NULL ORDER BY row_no LIMIT 10",
            args,
          )
        ).rows;
        return {
          ...counts,
          ...record,
          failures,
          finished: !!record.refusal || counts.done === record.total,
        };
      }),
  );
}
export async function consumeImport(io: Services, msg: Message, dead = false) {
  need(
    msg.kind === "import" &&
      msg.rows &&
      msg.offset !== undefined &&
      msg.rows.length <= 50,
  );
  const a = await io.ids.resolve(msg);
  const service: Actor = a ?? {
    ...msg,
    role: "member",
    tier: msg.orgId === "summit" ? "dedicated" : "shared",
    scopes: [],
  };
  let allowed = a?.role === "admin";
  if (a) allowed = allowed && (await paidForWork(io, a));
  await io.work(service, async (db) => {
    const record = (
      await db.query(
        "SELECT total,refusal FROM imports WHERE org_id=$1 AND import_id=$2 AND owner_id=$3 FOR UPDATE",
        [msg.orgId, msg.id, msg.userId],
      )
    ).rows[0];
    need(record);
    if (record.refusal) return;
    if (!allowed || !a) {
      await db.query(
        "UPDATE imports SET refusal='Membership, plan or admin role changed' WHERE org_id=$1 AND import_id=$2",
        [msg.orgId, msg.id],
      );
      return;
    }
    for (const [i, line] of msg.rows!.entries()) {
      const pos = msg.offset! + i + 1;
      need(pos > 0 && pos <= Number(record.total));
      const key = [a.orgId, msg.id, pos];
      if (
        (
          await db.query(
            "SELECT 1 FROM import_rows WHERE org_id=$1 AND import_id=$2 AND row_no=$3",
            key,
          )
        ).rows.length
      )
        continue;
      let error: string | null = dead ? "Delivery exhausted" : null;
      if (!dead)
        try {
          const fields = line.split(",").map((x) => x.trim());
          need(
            fields.length === 3 && /^\d+$/.test(fields[2]),
            "Invalid row layout",
          );
          const buyer = customer.parse(fields[0]);
          const order = item.parse({
            product: fields[1],
            quantity: Number(fields[2]),
          });
          await insertOrder(db, a, buyer, [order], "I-" + msg.id + "-" + pos);
        } catch (e) {
          if (e instanceof z.ZodError || e instanceof Problem)
            error = "Invalid customer, product or quantity";
          else throw e;
        }
      await db.query(
        "INSERT INTO import_rows(org_id,import_id,row_no,error) VALUES($1,$2,$3,$4)",
        [...key, error],
      );
    }
  });
}
