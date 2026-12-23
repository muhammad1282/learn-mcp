import { build, context, type viewUri } from "./register.ts";
import {
  guest,
  need,
  Problem,
  type Actor,
  type Services,
  type Row,
} from "./tenant.ts";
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
    if (path === "/health") return json({ service: "stockroom", step: 2 });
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
      return response;
    };
    if (
      req.method !== "GET" &&
      path !== "/mcp" &&
      (req.method !== "POST" ||
        req.headers.get("origin") !== io.site ||
        req.headers.get("content-type")?.split(";")[0] !== "application/json")
    )
      return json({ error: "Use the Stockroom console." }, 403);
    return await withActor({ ...guest, requestId: crypto.randomUUID() });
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
