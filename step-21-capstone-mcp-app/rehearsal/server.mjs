import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createMcpHandler } from "@modelcontextprotocol/server";
import { ZodError } from "zod";
import { openStore } from "./src/store.ts";
import { makeServer } from "./src/mcp.ts";
import {
  status,
  draftReply,
  compareModel,
  stopModel,
  generateWork,
} from "./local-model.mjs";
export const port = 4737;
const origin = "http://127.0.0.1:" + port;
const page = readFileSync(
  new URL("./dist/index.html", import.meta.url),
  "utf8",
);
export function service(store, generate = generateWork) {
  const mcp = createMcpHandler(() =>
    makeServer(
      store,
      page.replace('data-surface="web"', 'data-surface="mcp"'),
      generate,
    ),
  );
  const json = (d, status = 200) =>
    Response.json(d, { status, headers: { "cache-control": "no-store" } });
  const route = async (r) => {
    const u = new URL(r.url),
      p = u.pathname;
    if (
      u.origin !== origin ||
      r.headers.get("host") !== u.host ||
      (r.headers.has("origin") && r.headers.get("origin") !== origin) ||
      r.headers.get("sec-fetch-site") === "cross-site"
    )
      return json({ error: "Only local requests are allowed." }, 403);
    try {
      if (p === "/" && r.method === "GET")
        return new Response(page, {
          headers: {
            "content-type": "text/html; charset=utf-8",
            "cache-control": "no-store",
            "content-security-policy":
              "default-src 'none'; connect-src 'self'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; font-src data:; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
            "referrer-policy": "no-referrer",
            "x-content-type-options": "nosniff",
          },
        });
      if (p === "/health") return json({ ok: true, service: "rehearsal" });
      if (p === "/mcp") return await mcp.fetch(r);
      if (
        r.method !== "POST" ||
        r.headers.get("origin") !== origin ||
        r.headers.get("content-type")?.split(";")[0] !== "application/json"
      )
        return json({ error: "Open the local console." }, 403);
      const data = await r.json();
      if (p === "/api/studio")
        return json(await store.studio.handle(data.payload, generate));
      if (p === "/api/read")
        return json({ ...store.snapshot(data.employee), model: status() });
      if (p === "/api/change")
        return json({ ...store.mutate(data.payload), model: status() });
      if (p === "/api/history") {
        const run = store
          .get(data.employee)
          .runs.find((r) => r.id === data.run);
        return run ? json(run) : json({ error: "Unknown run" }, 404);
      }
      if (p === "/api/probe") return json(await compareModel(store, data));
      if (p === "/api/draft") return json(await draftReply(store, data));
      return json({ error: "Unknown operation." }, 404);
    } catch (e) {
      const safe =
        e instanceof Error &&
        /^(Choose |Use |This |Pick |A draft |The optional |Could not |Local model |The model )/.test(
          e.message,
        );
      return json(
        {
          error: safe
            ? e.message
            : e instanceof ZodError
              ? "Check the required fields, lengths and limits."
              : "Cannot finish this action. Check your local setup.",
        },
        400,
      );
    }
  };
  return {
    route,
    close: async () => {
      stopModel();
      await mcp.close();
      store.close();
    },
  };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const app = service(openStore());
  const listener = createServer(async (req, res) => {
    try {
      const parts = [];
      let count = 0;
      for await (const piece of req) {
        count += piece.length;
        if (count > 128000) {
          res.writeHead(413);
          res.end();
          return;
        }
        parts.push(piece);
      }
      const r = new Request(origin + req.url, {
        method: req.method,
        headers: req.headers,
        body: count ? Buffer.concat(parts) : undefined,
      });
      const reply = await app.route(r);
      res.writeHead(reply.status, Object.fromEntries(reply.headers));
      if (reply.body) for await (const bytes of reply.body) res.write(bytes);
      res.end();
    } catch {
      if (!res.headersSent) res.writeHead(400);
      res.end();
    }
  });
  listener.on("error", (e) => {
    console.error(
      e.code === "EADDRINUSE"
        ? "The local port is in use. Check " + origin
        : "Could not open the local server.",
    );
    process.exitCode = 1;
  });
  listener.listen(port, "127.0.0.1", () =>
    console.log(
      "Rehearsal is ready at " + origin + " · Local support simulation",
    ),
  );
  for (const sig of ["SIGINT", "SIGTERM"])
    process.once(sig, async () => {
      listener.close();
      await app.close();
      process.exit();
    });
}
