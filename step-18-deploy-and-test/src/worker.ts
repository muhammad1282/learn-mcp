import { scopedLogin } from "./scoped-login.ts";
import { createMcpHandler } from "agents/mcp/server";
import { serve, type Routes } from "./runtime.ts";
import { factory } from "./register.ts";
import {
  need,
  forTenant,
  type Row,
  type Message,
  type Services,
  type State,
} from "./tenant.ts";
import login from "./login.html?raw";
import { authFor } from "./auth.ts";
import { directory } from "./identity.ts";
import page from "../dist/widget.html?raw";
import guide from "../skills/monthly-sales-review/v1/SKILL.md?raw";
import { DurableObject } from "cloudflare:workers";
import { stateMachine } from "./state.ts";

import schema from "../db/auth.sql?raw";
import directorySchema from "../db/directory.sql?raw";

// One SQLite object in the staging Worker only. No public SQL route.
export class StageLogin extends DurableObject<{ STAGE_SEED: string }> {
  query(sql: string, values: SqlStorageValue[]) {
    const storage = this.ctx.storage;
    if (!storage.kv.get("initialized")) {
      storage.transactionSync(() => {
        for (const statement of (
          schema +
          ";" +
          directorySchema +
          ";" +
          this.env.STAGE_SEED
        ).split(";")) {
          if (statement.trim()) storage.sql.exec(statement);
        }
        storage.kv.put("initialized", true);
      });
    }
    const cursor = storage.sql.exec(sql, ...values);
    const results = cursor.toArray();
    return { success: true, results, meta: { changes: cursor.rowsWritten } };
  }
}

// Better Auth uses the D1 prepared statement interface.
function stageLogin(
  stub: Pick<StageLogin, "query"> | DurableObjectStub<StageLogin>,
) {
  function statement(sql: string, values: SqlStorageValue[] = []) {
    const all = async () => await stub.query(sql, values);
    return {
      bind: (...args: SqlStorageValue[]) => statement(sql, args),
      all,
      run: all,
      first: async (key?: string) => {
        const row = (await all()).results[0];
        return (key ? row?.[key] : row) ?? null;
      },
      raw: async () => (await all()).results.map((row) => Object.values(row)),
    };
  }
  return {
    prepare: statement,
    exec: () => {
      throw Error("Use prepared login queries only");
    },
    batch: async () => {
      throw Error("Unsupported batch");
    },
  } as unknown as D1Database;
}
export class UserState extends DurableObject {
  private machine() {
    const kv = this.ctx.storage.kv;
    return stateMachine({
      get: <T>(k: string) => kv.get<T>(k),
      set: (k, v) => kv.put(k, v),
    });
  }
  async consume(...args: Parameters<State["consume"]>) {
    return this.machine().consume(...args);
  }
  async useOnce(id: string) {
    return this.machine().useOnce(id);
  }
  async draft(...args: Parameters<State["draft"]>) {
    const d = await this.machine().draft(...args);
    if (d.expires) await this.ctx.storage.setAlarm(d.expires);
    return d;
  }
  async alarm() {
    await this.machine().draft("show");
  }
}
import { consumeImport } from "./imports.ts";
import {
  WorkflowEntrypoint,
  type WorkflowEvent,
  type WorkflowStep,
} from "cloudflare:workers";
import { processReport, status, update } from "./reports.ts";
export class SalesReport extends WorkflowEntrypoint<Env, Message> {
  async run(event: WorkflowEvent<Message>, step: WorkflowStep) {
    const m = event.payload,
      io = setup(this.env, this.ctx).io;
    const phase = async () => {
      await processReport(io, m);
      const a = await io.ids.resolve(m);
      if (!a) return "cancelled";
      return String((await status({ io, a }, m.id)).status);
    };
    let state = await step.do("check and calculate", phase);
    try {
      if (state === "input_required") {
        await step.waitForEvent("confirm years", {
          type: "confirm",
          timeout: "1 day",
        });
        state = await step.do("calculate approved range", phase);
      }
      if (state === "waiting" || state === "approved") {
        await step.waitForEvent("admin review", {
          type: "approve",
          timeout: "1 day",
        });
        state = await step.do("verify and publish", phase);
      }
      return state;
    } catch (e) {
      const a = await io.ids.resolve(m);
      if (a)
        await update(
          { io, a },
          m.id,
          state,
          "failed",
          "Workflow did not finish.",
        );
      throw e;
    }
  }
}
import { deliver, flush } from "./events.ts";
const mcp = createMcpHandler(factory);
const unavailable = (): never => {
  throw Error("Feature unavailable at this step");
};
function setup(env: Env, ctx: ExecutionContext): Routes {
  const site = env.APP_ORIGIN,
    cache = env.CACHE;
  const stage = env.AUTH_TABLES === "stage";
  const dbEnv = env as unknown as {
    AUTH_DB: D1Database;
    SHARED: Hyperdrive;
    ENTERPRISE: Hyperdrive;
    STAGE_SHARED: string;
    STAGE_ENTERPRISE: string;
  };
  const authDB = stage
    ? stageLogin(
        (
          ctx.exports as unknown as {
            StageLogin: DurableObjectNamespace<StageLogin>;
          }
        ).StageLogin.getByName("login"),
      )
    : env.AUTH_TABLES === "scoped"
      ? scopedLogin(dbEnv.AUTH_DB)
      : dbEnv.AUTH_DB;
  const auth = authFor(authDB, site, env.AUTH_SECRET);
  const tiers = async (org: string) =>
    (await authDB
      .prepare("SELECT tier,binding_name FROM tenants WHERE org_id=?")
      .bind(org)
      .first<Row>()) ?? undefined;
  const io: Services = {
    site,
    guide: "",
    widget: page,
    listed: false,
    changed: () => mcp.notify.resourcesChanged(),
    ids: directory(auth, tiers),
    secret: env.CONFIRM_SECRET,
    kv: {
      get: (k) => cache.get(k),
      put: (k, v) => cache.put(k, v),
      delete: (k) => cache.delete(k),
      keys: async (prefix) =>
        (await cache.list({ prefix })).keys.map((k) => k.name),
    },
    work: async (a, fn) => {
      const { Client } = await import("pg");
      const connectionString = stage
        ? a.tier === "dedicated"
          ? dbEnv.STAGE_ENTERPRISE
          : dbEnv.STAGE_SHARED
        : (a.tier === "dedicated" ? dbEnv.ENTERPRISE : dbEnv.SHARED)
            .connectionString;
      const db = new Client({
        connectionString,
        connectionTimeoutMillis: 5000,
      });
      await db.connect();
      try {
        await db.query("BEGIN");
        const value = await forTenant(db, a, fn);
        await db.query("COMMIT");
        return value;
      } catch (e) {
        await db.query("ROLLBACK");
        throw e;
      } finally {
        await db.end();
      }
    },
    embed: async (text) => {
      need(env.AI, "Connect the embeddings binding.");
      const result = await env.AI.run("@cf/baai/bge-m3", { text: [text] });
      need("data" in result && result.data?.[0]);
      return result.data[0];
    },
    state: (name) => ctx.exports.UserState.getByName(name),
    signal: async (id, type, user) => {
      const job = await ctx.exports.SalesReport.get(id);
      if (type === "stop") await job.terminate();
      else await job.sendEvent({ type, payload: { user } });
    },
    emit: async (m) => {
      if (m.kind === "import") return void (await env.IMPORTS.send(m));
      if (m.kind === "report") {
        await ctx.exports.SalesReport.create({ id: m.id, params: m });
        return;
      }
      if (m.kind === "event") return void (await env.EVENTS.send(m));
      unavailable();
    },
    checkout: unavailable,
    billLookup: unavailable,
  };
  io.guide = guide;
  return {
    io,
    home: page.replace('data-mode="host"', 'data-mode="web"'),
    handle: (req) => mcp(req, env, ctx),
    auth,
    login,
  };
}
const worker: ExportedHandler<Env, Message> = {
  async fetch(req, env, ctx) {
    try {
      const response = await serve(req, setup(env, ctx));
      if (env.AUTH_TABLES === "stage" && new URL(req.url).pathname === "/health")
        response.headers.set("x-stockroom-stage", "sqlite-v2");
      return response;
    } catch {
      return new Response("Setup required.", { status: 503 });
    }
  },
  async queue(batch, env, ctx) {
    const { io } = setup(env, ctx);
    for (const job of batch.messages) {
      try {
        if (job.body.kind === "event") await deliver(io, job.body);
        else await consumeImport(io, job.body, batch.queue.endsWith("-failed"));
        if (job.body.kind === "import") {
          const a = await io.ids.resolve(job.body);
          if (a) await flush({ io, a });
        }
        job.ack();
      } catch {
        job.retry();
      }
    }
  },
};
export default worker;
