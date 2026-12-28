import { record, saveReport } from "./protocol-report.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { staff } from "../accounts.mjs";
import { flow } from "./flow.mjs";
import { handle } from "../src/access.ts";
test("OAuth login, PKCE, three MCP views, staff access and isolated companies", async () => {
  const db = new DatabaseSync(":memory:"),
    pg = new PGlite();
  try {
    const { logins, sql } = await staff();
    const read = (p) => readFileSync(p, "utf8");
    db.exec(read("db/auth.sql"));
    db.exec(sql);
    await pg.exec(read("db/business.sql"));
    const origin = "http://127.0.0.1:4317";
    const env = {
      APP_ORIGIN: origin,
      AUTH_DB: db,
      AUTH_SECRET: crypto.randomUUID() + crypto.randomUUID(),
    };
    let allowed = true;
    const ctx = {
      exports: {
        PracticeLimit: { getByName: () => ({ take: async () => allowed }) },
      },
    };
    const page = read("preview/app.html");
    const request = (req) =>
      handle(
        req,
        env,
        ctx,
        page,
        read("src/login.html"),
        () => ({
          connect: async () => {},
          end: async () => {},
          query: (sql, p) => pg.query(sql, p),
        }),
        async (id) =>
          db
            .prepare(
              "SELECT organizationId AS tenant,userId AS user,CASE role WHEN 'admin' THEN 'manager' WHEN 'member' THEN 'staff' END AS role FROM member WHERE userId=? LIMIT 2",
            )
            .all(id),
      );
    const { access, login, rpc, req } = flow({
      io: { origin },
      logins,
      request,
    });
    assert.equal((await req("/mcp")).status, 401);
    assert.equal(
      (await req("/mcp", { headers: { authorization: "Bearer invalid" } }))
        .status,
      401,
    );
    const north = await access(),
      south = await access(await login(1)),
      staffToken = await access(await login(2));
    const call = (t, name, args = {}) =>
      rpc(t, "tools/call", { name, arguments: args });
    for (const [name, v] of [
      ["open_rehearsal", "team"],
      ["open_employee_import", "import"],
      ["open_employee_builder", "build"],
    ]) {
      assert.equal((await call(north, name)).structuredContent.screen, v);
    }
    assert.equal(
      (
        await rpc(north, "resources/read", {
          uri: "ui://rehearsal/workspace.html",
        })
      ).contents[0].text,
      page,
    );
    const write = {
      payload: {
        action: "create",
        name: "Lina",
        instructions: "Ask before booking",
        required: "time zone",
        forbidden: "confirmed",
      },
    };
    assert.equal(
      (await call(staffToken, "workspace_action", write)).isError,
      true,
    );
    const e = (await call(north, "workspace_action", write))._meta.data
      .employees[0];
    assert.equal(
      JSON.parse((await call(south, "list_employees")).content[0].text).length,
      0,
    );
    assert.equal(
      (
        await call(south, "prepare_employee_task", {
          id: e.id,
          task: "Book a demo",
        })
      ).isError,
      true,
    );
    const lesson = {
      payload: { action: "teach", id: e.id, guidance: "Ask for a time zone." },
    };
    // Neither a copied employee ID nor a forged context grants write access.
    for (const caller of [south, staffToken]) {
      const result = await call(caller, "workspace_action", lesson);
      assert.equal(result.isError, true);
      assert.doesNotMatch(JSON.stringify(result), /Ask for a time zone|foreign key/i);
    }
    assert.equal(
      (await call(south, "check_employee_answer", {
        id: e.id,
        answer: "Confirmed",
      })).isError,
      true,
    );
    const forged = await call(north, "workspace_action", {
      ...lesson, tenant: "south",
    });
    assert.equal(forged.isError, true);
    const saved = await call(north, "workspace_action", lesson);
    assert.deepEqual(saved._meta.data.employees[0].lessons, [lesson.payload.guidance]);
    assert.match(
      (
        await call(north, "prepare_employee_task", {
          id: e.id,
          task: "Book a demo",
        })
      ).content[0].text,
      /Ask for a time zone/,
    );
    const check = async (answer) =>
      JSON.parse(
        (await call(north, "check_employee_answer", { id: e.id, answer }))
          .content[0].text,
      ).issues;
    assert.equal((await check("Confirmed")).length, 2);
    assert.equal((await check("What time zone?")).length, 0);
    // Literal rules are case-insensitive substrings, not a calendar check.
    assert.deepEqual(await check("Your appointment is booked. Which time zone are you in?"), []);
    assert.deepEqual(await check("Which timezone?"), ["Missing time zone"]);
    assert.deepEqual(await check("Your booking is unconfirmed. Which time zone?"), ["Contains confirmed"]);
    // Explicit tool contract checks. Client routing is evaluated separately.
    const cases = JSON.parse(read("test/cases.json"));
    assert.equal(cases.length, 25);
    for (const c of cases) {
      const args = c.answer
        ? { id: e.id, answer: c.answer }
        : c.tool === "prepare_employee_task"
          ? { id: e.id, task: c.prompt }
          : {};
      const result = await call(north, c.tool, args);
      assert.ok(!result.isError, c.prompt);
      if (c.tool.startsWith("open_"))
        assert.equal(result.structuredContent.screen, c.result, c.prompt);
      else if (c.answer)
        assert.equal(
          JSON.parse(result.content[0].text).issues.length,
          c.result,
          c.prompt,
        );
      else assert.ok(result.content[0].text.includes(c.result), c.prompt);
      record(c, result);
    }
    saveReport();
    assert.equal(
      (await rpc(north, "prompts/get", { name: "review_employee" })).messages[0]
        .role,
      "user",
    );
    assert.match(
      (
        await rpc(north, "resources/read", {
          uri: "rehearsal://review/checklist",
        })
      ).contents[0].text,
      /approval/,
    );
    // Cross-tenant access must fail even when a still-valid token predates
    // removal or the user has acquired an ambiguous second membership.
    db.exec("INSERT INTO member(id,organizationId,userId,role,createdAt) VALUES('extra','south','north-admin','admin',CURRENT_TIMESTAMP)");
    const status = async () => (await req("/mcp", {
      headers: { authorization: "Bearer " + north },
    })).status;
    assert.equal(await status(), 403);
    db.exec("DELETE FROM member WHERE id='extra'");
    allowed = false;
    assert.equal(
      (await req("/mcp", { headers: { authorization: "Bearer " + north } }))
        .status,
      429,
    );
    allowed = true;
    db.exec("DELETE FROM member WHERE userId='north-admin'");
    assert.equal(await status(), 403);
  } finally {
    db.close();
    await pg.close();
  }
});
