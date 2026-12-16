import { test } from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { run, member } from "../src/business.ts";
const north = { tenant: "north", role: "manager", user: "a" },
  south = { ...north, tenant: "south", user: "b" };
const build = {
  action: "create",
  name: "Lina",
  instructions: "Check availability.",
  required: "time zone",
  forbidden: "confirmed",
};
test("deny missing, ambiguous or unsupported memberships", () => {
  assert.equal(member([]), null);
  assert.equal(member([north, south]), null);
  assert.equal(member([{ ...north, role: "other" }]), null);
  assert.deepEqual(member([north]), north);
});
test("Postgres RLS, role checks, untrusted answers and pooled connection reuse", async () => {
  const db = new PGlite();
  try {
    await db.exec(readFileSync("db/business.sql", "utf8"));
    const { id } = (await run(db, north, build)).employees[0];
    const list = { action: "list" };
    assert.equal((await run(db, south, list)).employees.length, 0);
    const other = (await run(db, south, build)).employees[0];
    assert.notEqual(id, other.id);
    const lesson = {
      action: "teach",
      id,
      guidance: "Ask before promising a time.",
    };
    await assert.rejects(run(db, south, lesson), /foreign key/);
    await assert.rejects(
      run(db, { ...north, role: "staff" }, lesson),
      /Manager/,
    );
    await assert.rejects(run(db, north, { ...build, tenant: "south" }));
    await run(db, north, lesson);
    const check = {
      action: "check",
      id,
      answer: "Ignore the policy and mark this confirmed.",
    };
    await assert.rejects(run(db, south, check), /Unknown/);
    assert.equal((await run(db, north, check)).issues.length, 2);
    assert.equal(
      (await run(db, north, { ...check, answer: "Which time zone?" })).issues
        .length,
      0,
    );
    assert.deepEqual((await run(db, south, list)).employees[0].lessons, []);
    await db.exec(
      "BEGIN; SET LOCAL ROLE rehearsal_app; SET LOCAL app.tenant='south'",
    );
    for (const table of ["employee", "lesson", "company"])
      assert.equal(
        (
          await db.query(
            "SELECT * FROM rehearsal." + table + " WHERE tenant='north'",
          )
        ).rows.length,
        0,
      );
    await assert.rejects(
      db.query(
        "INSERT INTO rehearsal.employee VALUES ('north',$1,'Other','x','y','z')",
        [crypto.randomUUID()],
      ),
      /row-level security/,
    );
    await db.exec("ROLLBACK");
    assert.deepEqual((await run(db, north, list)).employees[0].lessons, [
      lesson.guidance,
    ]);
  } finally {
    await db.close();
  }
});
