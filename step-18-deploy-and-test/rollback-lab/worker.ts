import {search, localEmbed} from "./revision.ts";

// Observe the actual parameter passed to Postgres. No database or customer data.
export default {
  async fetch(req: Request) {
    if (req.method !== "GET" || new URL(req.url).pathname !== "/probe")
      return new Response("Not found", {status:404});
    let phrase: string | null = null;
    const db = {query: async (sql:string, args:unknown[]) => {
      if (!sql.includes("FROM products") || args[0] !== "fixture") throw Error("Unexpected query");
      if (typeof args[3] === "string") phrase = args[3];
      return {rows:[]};
    }};
    const io = {embed: localEmbed, work: async (_:unknown, run:Function) => run(db)};
    const tools = new Map();
    search({a:{orgId:"fixture"},io} as any, (name, _desc, _schema, call) => tools.set(name,call));
    await tools.get("find_products")({query:"reading in the dark"});
    return Response.json({phrase}, {headers:{"Cache-Control":"no-store"}});
  }
};
