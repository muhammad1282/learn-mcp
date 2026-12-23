import { readdir, readFile } from "node:fs/promises";
const dir = new URL("../db/migrations/", import.meta.url);
export async function migrate(db) {
  await db.query(
    "CREATE TABLE IF NOT EXISTS stockroom_migrations(file text PRIMARY KEY,applied_at timestamptz default now())",
  );
  for (const file of (await readdir(dir))
    .filter((x) => /^\d+.*\.sql$/.test(x))
    .sort()) {
    if (
      (
        await db.query("SELECT file FROM stockroom_migrations WHERE file=$1", [
          file,
        ])
      ).rows.length
    )
      continue;
    const sql = await readFile(new URL(file, dir), "utf8");
    try {
      await db.query("BEGIN");
      await db.query("SELECT set_config('app.tenant_id','cedar',true)");
      if (db.exec) await db.exec(sql);
      else await db.query(sql);
      await db.query("INSERT INTO stockroom_migrations(file) VALUES($1)", [
        file,
      ]);
      await db.query("COMMIT");
    } catch (e) {
      await db.query("ROLLBACK");
      throw e;
    }
  }
}
export async function seed(db, target) {
  if (!target || target === "cedar") return;
  await db.query("BEGIN");
  try {
    for (const table of [
      "customers",
      "categories",
      "products",
      "orders",
      "order_items",
      "settings",
    ]) {
      if (
        !(await db.query("SELECT to_regclass($1) AS name", [table])).rows[0]
          .name
      )
        continue;
      await db.query("SELECT set_config('app.tenant_id','cedar',true)");
      await db.query(
        "CREATE TEMP TABLE copy_rows ON COMMIT DROP AS SELECT * FROM " +
          table +
          " WHERE org_id='cedar'",
      );
      await db.query("SELECT set_config('app.tenant_id',$1,true)", [target]);
      await db.query("UPDATE copy_rows SET org_id=$1", [target]);
      await db.query(
        "INSERT INTO " +
          table +
          " SELECT * FROM copy_rows ON CONFLICT DO NOTHING",
      );
      await db.query("DROP TABLE copy_rows");
    }
    await db.query("COMMIT");
  } catch (e) {
    await db.query("ROLLBACK");
    throw e;
  }
}
