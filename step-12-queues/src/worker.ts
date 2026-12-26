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
const mcp = createMcpHandler(factory);
const unavailable = (): never => {
  throw Error("Feature unavailable at this step");
};
function setup(env: Env, ctx: ExecutionContext): Routes {
  const site = env.APP_ORIGIN,
    cache = env.CACHE;
  const authDB = env.AUTH_TABLES === "scoped" ? scopedLogin(env.AUTH_DB) : env.AUTH_DB;
  const auth = authFor(authDB, site, env.AUTH_SECRET);
  const tiers = async (org: string) =>
    (await authDB.prepare(
      "SELECT tier,binding_name FROM tenants WHERE org_id=?",
    )
      .bind(org)
      .first<Row>()) ?? undefined;
  const io: Services = {
    site,
    guide: "",
    widget: page,
    listed: false,
    changed: () => mcp.notify.resourcesChanged(),
    ids: directory(auth, tiers),
    secret: "",
    kv: {
      get: (k) => cache.get(k),
      put: (k, v) => cache.put(k, v),
      delete: (k) => cache.delete(k),
      keys: async (prefix) =>
        (await cache.list({ prefix })).keys.map((k) => k.name),
    },
    work: async (a, fn) => {
      const { Client } = await import("pg");
      const connectionString = (
        a.tier === "dedicated" ? env.ENTERPRISE : env.SHARED
      ).connectionString;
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
    signal: unavailable,
    emit: async (m) => {
      if (m.kind === "import") return void (await env.IMPORTS.send(m));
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
      return await serve(req, setup(env, ctx));
    } catch {
      return new Response("Setup required.", { status: 503 });
    }
  },
  async queue(batch, env, ctx) {
    const { io } = setup(env, ctx);
    for (const job of batch.messages) {
      try {
        await consumeImport(io, job.body, batch.queue.endsWith("-failed"));
        job.ack();
      } catch {
        job.retry();
      }
    }
  },
};
export default worker;
