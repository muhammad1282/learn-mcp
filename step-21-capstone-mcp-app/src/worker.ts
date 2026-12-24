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
    if (
      env.APP_ORIGIN === "https://learn-mcp-step-21-staging.umar050710.workers.dev" &&
      new URL(req.url).pathname === "/api/auth/oauth2/token" &&
      r.status === 400
    ) {
      const data = await r.clone().json<{error?: string; error_description?: string}>().catch(() => null);
      const category = ["invalid_client", "invalid_grant", "invalid_request", "invalid_scope", "invalid_target", "unauthorized_client", "unsupported_grant_type"].find(code => code === data?.error);
      const reason = ["audience", "issuer", "signature", "jwks", "assertion", "verifier", "redirect", "resource", "expired", "client_id", "client secret", "scope", "authorization code", "algorithm", "challenge"].find(word => String(data?.error_description).toLowerCase().includes(word));
      console.info("Rehearsal OAuth " + (category ?? "other") + " " + (reason ?? "other"));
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
