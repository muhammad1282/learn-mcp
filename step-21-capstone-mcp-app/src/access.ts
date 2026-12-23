import { createMcpHandler } from "@modelcontextprotocol/server";
import { requireMcpAuth } from "@better-auth/mcp";

import { authFor } from "./auth.ts";
import { member, run } from "./business.ts";
import { make } from "./tools.ts";
const routes = new Set([
  "sign-in/email",
  "sign-out",
  "get-session",
  "jwks",
  "oauth2/authorize",
  "oauth2/token",
  "oauth2/register",
  "oauth2/consent",
  "oauth2/revoke",
  "oauth2/userinfo",
  "oauth2/public-client",
  "oauth2/continue",
]);
export async function handle(
  req: Request,
  env: Env,
  ctx: ExecutionContext,
  page: string,
  login: string,
  createClient = async () =>
    new (await import("pg")).Client({
      connectionString: env.BUSINESS_DB.connectionString,
      connectionTimeoutMillis: 5000,
    }),
  resolve = async (id: string) =>
    (
      await env.AUTH_DB.prepare(
        "SELECT organizationId as tenant,userId as user,CASE role WHEN 'admin' THEN 'manager' WHEN 'member' THEN 'staff' END as role FROM member WHERE userId=? LIMIT 2",
      )
        .bind(id)
        .all<Record<string, string>>()
    ).results,
) {
  const u = new URL(req.url),
    p = u.pathname;
  if (u.origin !== env.APP_ORIGIN)
    return new Response("Wrong origin", { status: 400 });
  if (!env.AUTH_SECRET || env.AUTH_SECRET.length < 32)
    return new Response("Setup required", { status: 503 });
  if (p === "/health") return Response.json({ service: "rehearsal" });
  const auth = authFor(env.AUTH_DB, u.origin, env.AUTH_SECRET);
  if (
    p.startsWith("/.well-known/") ||
    p.startsWith("/api/auth/.well-known/") ||
    (p.startsWith("/api/auth/") && routes.has(p.slice(10)))
  )
    return auth.handler(req);
  if (p === "/login" || p === "/consent")
    return new Response(login, {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
        "content-security-policy":
          "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
        "referrer-policy": "no-referrer",
      },
    });
  if (p !== "/mcp")
    return new Response("Connect your MCP client to /mcp", {
      status: p === "/" ? 200 : 404,
    });
  return requireMcpAuth(
    auth,
    async (request, claims) => {
      const rows = claims.sub ? await resolve(claims.sub) : [];
      const actor = member(rows);
      if (!actor || actor.user !== claims.sub) return new Response("Membership required", { status: 403 });
      const quota = ctx.exports.PracticeLimit.getByName(
        JSON.stringify([actor.tenant, actor.user]),
      );
      if (!(await quota.take()))
        return new Response("Try later", { status: 429 });
      const handler = createMcpHandler(() =>
        make(page, async (x) => {
          const db = await createClient();
          await db.connect();
          try {
            return await run(db, actor, x);
          } finally {
            await db.end();
          }
        }),
      );
      return handler.fetch(request);
    },
    { resource: u.origin + "/mcp", requiredScopes: ["rehearsal"] },
  )(req);
}
