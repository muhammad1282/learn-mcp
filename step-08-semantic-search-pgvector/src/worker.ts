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
import page from "./home.html?raw";
import login from "./login.html?raw";
import { authFor } from "./auth.ts";
import { directory } from "./identity.ts";
const mcp = createMcpHandler(factory);
const unavailable = (): never => {
  throw Error("Feature unavailable at this step");
};
// Reuse configuration within one Worker environment. Requests and sessions remain per call.
const providers = new WeakMap<Env, ReturnType<typeof authFor>>();
function setup(env: Env, ctx: ExecutionContext): Routes {
  const site = env.APP_ORIGIN,
    cache = env.CACHE;
  let auth = providers.get(env);
  if (!auth) {
    auth = authFor(env.AUTH_DB, site, env.AUTH_SECRET);
    providers.set(env, auth);
  }
  const tiers = async (org: string) =>
    (await env.AUTH_DB.prepare(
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
    state: () => ({
      draft: unavailable,
      useOnce: unavailable,
      consume: unavailable,
    }),
    signal: unavailable,
    emit: async (m) => {
      unavailable();
    },
    checkout: unavailable,
    billLookup: unavailable,
  };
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
};
export default worker;
