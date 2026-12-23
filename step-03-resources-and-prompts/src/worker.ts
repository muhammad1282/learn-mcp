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
const mcp = createMcpHandler(factory);
const unavailable = (): never => {
  throw Error("Feature unavailable at this step");
};
function setup(env: Env, ctx: ExecutionContext): Routes {
  const site = env.APP_ORIGIN,
    cache = env.CACHE;
  const io: Services = {
    site,
    guide: "",
    widget: page,
    listed: false,
    changed: () => mcp.notify.resourcesChanged(),
    ids: {
      resolve: unavailable,
      members: unavailable,
      companies: unavailable,
      invite: unavailable,
      remove: unavailable,
    },
    secret: "",
    kv: {
      get: (k) => cache.get(k),
      put: (k, v) => cache.put(k, v, { expirationTtl: 86400 }),
      delete: (k) => cache.delete(k),
      keys: async (prefix) =>
        (await cache.list({ prefix })).keys.map((k) => k.name),
    },
    work: unavailable,
    embed: unavailable,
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
