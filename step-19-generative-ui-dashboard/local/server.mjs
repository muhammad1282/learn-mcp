import { createServer } from "node:http";
import { lab } from "./app.mjs";
const sim = await lab({ auto: true });
const base = sim.io.site;
const listener = createServer(async (req, res) => {
  try {
    if (
      req.headers.host !== new URL(base).host ||
      (req.headers.origin && req.headers.origin !== base)
    ) {
      res.writeHead(403).end();
      return;
    }
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      if (size > 260000) {
        res.writeHead(413).end();
        return;
      }
      chunks.push(chunk);
    }
    const input = new Request(base + req.url, {
      method: req.method,
      headers: req.headers,
      body: size ? Buffer.concat(chunks) : undefined,
    });
    const r = await sim.request(input);
    const headers = Object.fromEntries(r.headers);
    if (r.headers.has("set-cookie"))
      headers["set-cookie"] = r.headers.getSetCookie();
    res.writeHead(r.status, headers);
    if (r.body) for await (const c of r.body) res.write(c);
    res.end();
  } catch {
    if (!res.headersSent) res.writeHead(500);
    res.end("Local service unavailable.");
  }
});
listener.listen(Number(new URL(base).port), "127.0.0.1", () =>
  console.log(
    "Step 19 running at " + base + " · synthetic records, reset on restart",
  ),
);
process.once("SIGINT", async () => {
  listener.close();
  await sim.close();
  process.exit(0);
});
