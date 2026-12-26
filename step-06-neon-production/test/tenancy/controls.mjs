import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";

function checkSql(sql) {
  if (
    !/\b(?:SELECT|DELETE|UPDATE)\b/i.test(sql) ||
    !/\b(?:FROM|UPDATE)\s+(?:staging\.)?(?:orders|order_items|customers|products|categories|flat_sales|policy_passages|policy_documents|imports|import_rows|settings|reports|outbox|deliveries|subscriptions|plans|checkout_sessions|payment_events)\b/i.test(
      sql,
    )
  )
    return;
  assert.match(
    sql,
    /\bWHERE\b[\s\S]*\borg_id\s*=\s*\$\d/i,
    "tenant predicate missing",
  );
}
export async function controls(l, a, tools) {
  const db = l.databases.shared;
  for (const tool of tools) {
    const fields = tool.inputSchema.properties ?? {};
    assert.ok(!("orgId" in fields) && !("userId" in fields), tool.name);
    const res = await l.call(a, tool.name, { orgId: "river", userId: "rida" });
    assert.equal(res.isError, true, tool.name);
  }
  const privileges = (
    await db.query(
      "SELECT rolbypassrls,rolsuper FROM pg_roles WHERE rolname='stockroom06_connector'",
    )
  ).rows[0];
  assert.deepEqual(privileges, { rolbypassrls: false, rolsuper: false });
  const badWrite =
    "INSERT INTO orders(org_id,order_id,customer_id,sold) VALUES('river','negative-control','C1',current_date)";
  const rejectWrite = async () =>
    assert.rejects(
      () => l.io.work(a, (tx) => tx.query(badWrite)),
      /row-level security/,
    );
  await rejectWrite();
  // Only this test's in-memory database is mutated. Always roll back the deliberate defect.
  const rollback = new Error("rollback control");
  await assert.rejects(
    () =>
      db.transaction(async (tx) => {
        await tx.query("ALTER POLICY tenant_rows ON orders WITH CHECK (true)");
        await tx.query("SET LOCAL ROLE stockroom06_connector");
        await tx.query("SELECT set_config('app.tenant_id','cedar',true)");
        await assert.rejects(
          async () =>
            assert.rejects(() => tx.query(badWrite), /row-level security/),
          /Missing expected rejection/,
        );
        throw rollback;
      }),
    (e) => e === rollback,
  );
  await rejectWrite();
  const valid = (rows) => {
    assert.ok(
      rows.length > 0 && rows.every((r) => r.org_id === a.orgId),
      "missing or mixed company",
    );
  };
  const sql = "SELECT DISTINCT org_id FROM orders";
  await db.transaction(async (tx) => {
    await tx.query("SET LOCAL ROLE stockroom06_connector");
    const outside = (await tx.query(sql)).rows;
    assert.throws(() => valid(outside), /missing or mixed/);
  });
  valid(await l.io.work(a, async (tx) => (await tx.query(sql)).rows));
  assert.throws(() => checkSql(sql), /tenant predicate missing/);
  for (const file of (await readdir("src")).filter((f) => f.endsWith(".ts"))) {
    const code = await readFile("src/" + file, "utf8");
    // Inspect literal query strings, including templates with interpolated JOINs.
    for (const m of code.matchAll(/\.query\(\s*(["'`])([\s\S]*?)\1/g))
      checkSql(m[2]);
  }
  console.log(
    "PASS three isolation controls · rejected field overrides on " +
      tools.length +
      " tools",
  );
}
