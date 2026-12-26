import { build, context, type viewUri } from "./register.ts";
import {
  guest,
  need,
  Problem,
  type Actor,
  type Services,
  type Row,
} from "./tenant.ts";
import { requireMcpAuth } from "@better-auth/mcp";
import { invitation } from "./identity.ts";
import type { Auth } from "./auth.ts";
import { flush } from "./events.ts";
const asHtml = (s: string) =>
  new Response(s, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
      "Content-Security-Policy":
        "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
    },
  });
const json = (x: unknown, status = 200) =>
  Response.json(x, {
    status,
    headers: { "Cache-Control": "private,no-store" },
  });
export type Routes = {
  io: Services;
  handle: (r: Request) => Promise<Response>;
  home: string;
  auth: Auth;
  login: string;
  webhook: (req: Request) => Promise<Response>;
};
export async function serve(req: Request, opts: Routes) {
  const { io, handle } = opts;
  const url = new URL(req.url);
  const path = url.pathname;
  try {
    if (
      url.origin !== io.site ||
      (req.headers.has("host") && req.headers.get("host") !== url.host)
    )
      return json({ error: "Wrong origin" }, 400);
    if (path === "/health") return json({ service: "stockroom", step: 20 });
    const withActor = async (a: Actor) => {
      const s = { a, io };
      const run = async () => {
        if (path === "/mcp") return handle(req);
        if (path === "/" || path === "/plans") return asHtml(opts.home);
        const { tools } = await build(s);
        if (path === "/tools")
          return json({
            company: a.orgId,
            role: a.role,
            tools: [...tools].map(([name, t]) => ({
              name,
              description: t.description,
              schema: t.example,
            })),
          });
        if (path === "/call" && req.method === "POST") {
          const { name, args } = (await req.json()) as {
            name: string;
            args: Row;
          };
          const t = tools.get(name);
          need(t, "Select an available tool.");
          return json(await t.invoke(args));
        }
        return json({ error: "Not found" }, 404);
      };
      const response = await context.run(s, run);
      if (req.method === "POST" && (path === "/mcp" || path === "/call"))
        await flush(s).catch(() => console.warn("outbox_pending"));
      return response;
    };
    if (path === "/stripe" && req.method === "POST" && !io.listed)
      return await opts.webhook(req);
    const auth = opts.auth;
    if (
      path.startsWith("/.well-known/") ||
      path.startsWith("/api/auth/.well-known/") ||
      /^\/api\/auth\/(sign-in\/(email|sso)|sign-out|get-session|jwks|oauth2\/(authorize|token|register|revoke|consent|continue|userinfo|public-client)|sso\/callback\/[a-zA-Z0-9_-]+)$/.test(
        path,
      )
    )
      return await auth.handler(req);
    if (path === "/login" || path === "/consent" || path === "/choose")
      return asHtml(opts.login);
    if (path === "/mcp")
      return await requireMcpAuth(
        auth,
        async (_r, claims) => {
          if (!claims.sub || typeof claims.org !== "string")
            return json({ error: "Reconnect and choose a company." }, 403);
          const a = await io.ids.resolve(
            {
              orgId: claims.org,
              userId: claims.sub,
              requestId: crypto.randomUUID(),
            },
            String(claims.scope).split(" "),
          );
          if (!a) return json({ error: "Membership unavailable." }, 403);
          return withActor(a);
        },
        {
          resource: io.site + "/mcp",
          requiredScopes: ["sales:read"],
          challengeScopes: ["sales:read", "sales:write"],
        },
      )(req);
    if (
      req.method !== "GET" &&
      path !== "/mcp" &&
      (req.method !== "POST" ||
        req.headers.get("origin") !== io.site ||
        req.headers.get("content-type")?.split(";")[0] !== "application/json")
    )
      return json({ error: "Use the Stockroom console." }, 403);
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session)
      return path === "/" || path === "/plans"
        ? Response.redirect(io.site + "/login", 302)
        : json({ error: "Sign in first." }, 401);
    const u = session.user;
    if (path === "/staff")
      return json({
        companies: await io.ids.companies(u.id),
        invites: u.emailVerified ? await invitation(auth, u.email) : [],
      });
    if (req.method === "POST" && (path === "/company" || path === "/accept")) {
      const { id } = (await req.json()) as { id: string };
      need(typeof id === "string" && id.length <= 120);
      if (path === "/company") {
        need(
          (await io.ids.companies(u.id)).some((c) => c.id === id),
          "Choose your own company.",
        );
        await auth.api.setActiveOrganization({
          headers: req.headers,
          body: { organizationId: id },
        });
      } else {
        need(u.emailVerified, "Verify the email first.");
        await invitation(auth, u.email, id);
        await auth.api.acceptInvitation({
          headers: req.headers,
          body: { invitationId: id },
        });
      }
      return json({ ok: true });
    }
    const orgId = session.session.activeOrganizationId;
    if (!orgId) return Response.redirect(io.site + "/choose", 302);
    const a = await io.ids.resolve({
      orgId,
      userId: u.id,
      requestId: crypto.randomUUID(),
    });
    if (!a) return json({ error: "Membership changed. Reconnect." }, 403);
    return await withActor(a);
  } catch (e) {
    return json(
      {
        error:
          e instanceof Problem
            ? e.message
            : "Operation unavailable. Review the input or sign in again.",
      },
      e instanceof Problem ? 403 : 400,
    );
  }
}
