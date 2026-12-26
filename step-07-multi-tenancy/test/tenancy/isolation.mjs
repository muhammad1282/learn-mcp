import assert from "node:assert/strict";
export async function isolation(l, a, other) {
  const db = l.databases.shared;
  const tables = (
    await db.query(
      "SELECT n.nspname||'.'||t.relname AS name,t.relrowsecurity AS rls,t.relforcerowsecurity AS forced FROM pg_class t JOIN pg_namespace n ON n.oid=t.relnamespace WHERE t.relkind='r' AND n.nspname IN ('public','staging') AND EXISTS(SELECT 1 FROM pg_attribute c WHERE c.attrelid=t.oid AND c.attname='org_id')",
    )
  ).rows;
  assert.ok(tables.length >= 6);
  for (const t of tables) {
    assert.ok(t.rls && t.forced, t.name);
    assert.match(t.name, /^[a-z_]+\.[a-z_]+$/);
    await l.io.work(a, async (tx) => {
      const q = "SELECT DISTINCT org_id FROM " + t.name;
      const access = (
        await tx.query(
          "SELECT has_table_privilege(current_user,$1,'SELECT') AS ok",
          [t.name],
        )
      ).rows[0];
      if (access.ok)
        assert.ok(
          (await tx.query(q)).rows.every((r) => r.org_id === a.orgId),
          t.name,
        );
    });
  }
  const count = (actor) =>
    l.io.work(
      actor,
      async (tx) =>
        (await tx.query("SELECT count(*)::int AS n FROM orders")).rows[0].n,
    );
  assert.equal(await count(a), 365);
  assert.equal(await count(other), 365);
  await assert.rejects(
    () =>
      l.io.work(a, (tx) =>
        tx.query(
          "INSERT INTO orders(org_id,order_id,customer_id,sold) VALUES('river','wrong','C1',current_date)",
        ),
      ),
    /row-level security/,
  );
  await db.transaction(async (tx) => {
    await tx.query("SET LOCAL ROLE stockroom07_connector");
    assert.deepEqual((await tx.query("SELECT * FROM orders")).rows, []);
  });
  assert.equal((await l.actor("summit", "nora")).tier, "dedicated");
  assert.equal(await l.actor("cedar", "rida"), null);
  console.log(tables.length + " tenant tables inspected");
}
