import { readFile } from "node:fs/promises";
import { createMcpHandler } from "@modelcontextprotocol/server";
import { serve } from "../src/runtime.ts";
import { factory, build } from "../src/register.ts";
import { guest, forTenant } from "../src/tenant.ts";
import { authFor } from "../src/auth.ts";
import { directory } from "../src/identity.ts";
import { DatabaseSync } from "node:sqlite";
import { hashPassword } from "better-auth/crypto";
import { PGlite } from "@electric-sql/pglite";
import { migrate, seed } from "./migrations.mjs";
import { vector } from "@electric-sql/pglite-pgvector";
import { localEmbed, indexSamples } from "../src/search.ts";
import { stateMachine } from "../src/state.ts";
import { consumeImport } from "../src/imports.ts";
import { processReport } from "../src/reports.ts";
import { deliver, flush } from "../src/events.ts";
import { applyEvent, eventSchema } from "../src/billing.ts";
import Stripe from "stripe";
const read = (file) => readFile(new URL("../" + file, import.meta.url), "utf8");
export async function lab({ auto = false } = {}) {
  const site = "http://127.0.0.1:4520";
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
  sqlite = new DatabaseSync(":memory:");
  sqlite.exec(await read("db/auth.sql"));
  sqlite.exec(await read("db/directory.sql"));
  const now = new Date().toISOString();
  for (const org of ["cedar", "river", "summit"])
    sqlite
      .prepare(
        "INSERT INTO organization(id,name,slug,createdAt) VALUES(?,?,?,?)",
      )
      .run(org, org[0].toUpperCase() + org.slice(1) + " Trading", org, now);
  for (const [id, name, org, role] of [
    ["alex", "Alex · Admin", "cedar", "admin"],
    ["sam", "Sam · Staff", "cedar", "member"],
    ["rida", "Rida · River admin", "river", "admin"],
    ["nora", "Nora · Enterprise admin", "summit", "admin"],
  ]) {
    const email = id + "@example.invalid",
      password = crypto.randomUUID();
    sqlite
      .prepare(
        "INSERT INTO user(id,name,email,emailVerified,createdAt,updatedAt) VALUES(?,?,?,1,?,?)",
      )
      .run(id, name, email, now, now);
    sqlite
      .prepare(
        "INSERT INTO account(id,accountId,providerId,userId,password,createdAt,updatedAt) VALUES(?,?,'credential',?,?,?,?)",
      )
      .run(id, id, id, await hashPassword(password), now, now);
    sqlite
      .prepare(
        "INSERT INTO member(id,organizationId,userId,role,createdAt) VALUES(?,?,?,?,?)",
      )
      .run(org + "-" + id, org, id, role, now);
    accounts.push({ email, password, name });
  }
  sqlite
    .prepare(
      "INSERT INTO member(id,organizationId,userId,role,createdAt) VALUES('river-alex','river','alex','member',?)",
    )
    .run(now);
  auth = authFor(sqlite, site, secret);
  ids = directory(auth, async (id) =>
    sqlite
      .prepare("SELECT tier,binding_name FROM tenants WHERE org_id=?")
      .get(id),
  );
  login = (await read("src/login.html")).replace(
    "// LOCAL_BUTTONS",
    "sso.hidden=form.hidden=true;for(const x of " +
      JSON.stringify(accounts) +
      ")button(x.name,()=>send('sign-in/email',{email:x.email,password:x.password}));",
  );
  async function database() {
    const pg = new PGlite({
      extensions: { vector },
    });
    await migrate(pg);
    return pg;
  }
  databases.shared = await database();
  await seed(databases.shared, "river");
  databases.dedicated = await database();
  await seed(databases.dedicated, "summit");
  widget = await read("dist/widget.html");
  guide = await read("skills/monthly-sales-review/v1/SKILL.md");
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
    state: (name) => {
      if (!boxes.has(name)) boxes.set(name, new Map());
      return stateMachine(boxes.get(name));
    },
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
    embed: localEmbed,
    billLookup: async (id, org) => {
      if (org && !routing.has(id)) routing.set(id, org);
      return routing.get(id) ?? null;
    },
    checkout: async () => {
      const id = "cs_test_" + crypto.randomUUID();
      return { id, url: site + "/plans?demo=" + id };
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
      if (job.kind === "import") await consumeImport(io, job);
      if (job.kind === "report" && !stopped.has(job.id)) {
        routing.set("report:" + job.id, job);
        await processReport(io, job);
      }
      if (job.kind === "event") await deliver(io, job);
      if (job.kind === "import") {
        const a = await ids.resolve(job);
        if (a) await flush({ io, a });
      }
    }
  }
  for (const [org, user] of [
    ["cedar", "alex"],
    ["river", "rida"],
    ["summit", "nora"],
  ])
    await indexSamples(await session(org, user));
  const stripe = new Stripe("sk_test_" + crypto.randomUUID());
  sign = (payload) =>
    stripe.webhooks.generateTestHeaderString({ payload, secret });
  webhook = async (req) => {
    const data = await stripe.webhooks.constructEventAsync(
      await req.text(),
      req.headers.get("stripe-signature"),
      secret,
    );
    const applied = await applyEvent(
      io,
      eventSchema.parse(data),
      async (orgId) => ({
        orgId,
        userId: "billing",
        role: "member",
        tier: orgId === "summit" ? "dedicated" : "shared",
        requestId: crypto.randomUUID(),
        scopes: [],
      }),
    );
    return Response.json({ applied });
  };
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
