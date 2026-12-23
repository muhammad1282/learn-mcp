import { handle } from "./access.ts";
import page from "../preview/app.html?raw";
import login from "./login.html?raw";
export { PracticeLimit } from "./quota.ts";
export default {
  async fetch(req, env, ctx) {
    const start = Date.now(),
      id = crypto.randomUUID();
    let r: Response;
    try {
      r = await handle(req, env, ctx, page, login);
    } catch {
      r = new Response("Service unavailable", { status: 503 });
    }
    console.info(
      JSON.stringify({
        id,
        ms: Date.now() - start,
        status: r.status,
        operation: new URL(req.url).pathname === "/mcp" ? "mcp" : "setup",
      }),
    );
    const result = new Response(r.body, r);
    result.headers.set("x-request-id", id);
    return result;
  },
} satisfies ExportedHandler<Env>;
