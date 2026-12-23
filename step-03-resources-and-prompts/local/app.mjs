import { readFile } from "node:fs/promises";
import { createMcpHandler } from "@modelcontextprotocol/server";
import { serve } from "../src/runtime.ts";
import { factory, build } from "../src/register.ts";
import { guest, forTenant } from "../src/tenant.ts";
const read = (file) => readFile(new URL("../" + file, import.meta.url), "utf8");
export async function lab({ auto = false } = {}) {
  const site = "http://127.0.0.1:4503";
  const kv = new Map(),
    boxes = new Map(),
    jobs = [],
    routing = new Map(),
    stopped = new Set(),
    databases = {};
  let auth,
    login,
    sqlite,
    ids,
    accounts = [],
    widget = "",
    guide = "",
    webhook,
    sign;
  const secret = crypto.randomUUID() + crypto.randomUUID();
  const mcp = createMcpHandler(factory);
  const io = {
    site,
    secret,
    widget,
    guide,
    listed: false,
    ids,
    kv: {
      get: async (k) => kv.get(k) ?? null,
      put: async (k, v) => kv.set(k, v),
      delete: async (k) => kv.delete(k),
      keys: async (prefix) =>
        [...kv.keys()].filter((k) => k.startsWith(prefix)),
    },
    changed: () => mcp.notify.resourcesChanged(),
    work: (a, fn) =>
      databases[a.tier].transaction((tx) => forTenant(tx, a, fn)),
    state: (name) => {},
    emit: async (job) => {
      jobs.push(job);
      if (auto)
        setTimeout(
          () => drain().catch(() => console.warn("Local job pending")),
          50,
        );
    },
    signal: async (id, type, user) => {
      if (type === "stop") {
        stopped.add(id);
        return;
      }
      const job = routing.get("report:" + id);
      if (job) await io.emit(job);
    },
  };
  const actor = async (orgId = "cedar", userId = "alex") =>
    ids
      ? ids.resolve({ orgId, userId, requestId: crypto.randomUUID() })
      : guest;
  const session = async (...args) => ({ io, a: await actor(...args) });
  const call = async (a, name, args = {}) => {
    const t = (await build({ io, a })).tools.get(name);
    if (!t) throw Error("Missing tool " + name);
    return t.invoke(args);
  };
  async function drain() {
    while (jobs.length) {
      const job = jobs.shift();
    }
  }
  const routes = {
    io,
    auth,
    login,
    home: widget
      ? widget.replace('data-mode="host"', 'data-mode="web"')
      : await read("src/home.html"),
    handle: (req) => mcp.fetch(req),
    webhook,
  };
  return {
    routes,
    io,
    accounts,
    sqlite,
    databases,
    jobs,
    stopped,
    actor,
    call,
    session,
    drain,
    sign,
    request: (req) => serve(req, routes),
    async close() {
      await mcp.close();
      sqlite?.close();
      for (const pg of Object.values(databases)) await pg.close();
    },
  };
}
