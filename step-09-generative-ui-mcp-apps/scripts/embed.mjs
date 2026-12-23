import { Client } from "pg";
import { forTenant } from "../src/tenant.ts";
import { indexSamples } from "../src/search.ts";
const {
  WORKERS_AI_API_TOKEN: token,
  WORKERS_AI_ACCOUNT: account,
  INDEX_DATABASE_URL: connectionString,
} = process.env;
if (!token || !account || !connectionString || !process.argv[2])
  throw Error(
    "Supply an explicit index database, org, Workers AI account and scoped token.",
  );
const db = new Client({ connectionString });
db.on("error", () => console.error("Database unavailable"));
await db.connect();
const io = {
  embed: async (text) => {
    const res = await fetch(
      "https://api.cloudflare.com/client/v4/accounts/" +
        encodeURIComponent(account) +
        "/ai/run/@cf/baai/bge-m3",
      {
        method: "POST",
        headers: {
          Authorization: "Bearer " + token,
          "content-type": "application/json",
        },
        body: JSON.stringify({ text: [text] }),
      },
    );
    if (!res.ok) throw Error("Embedding service unavailable");
    return (await res.json()).result.data[0];
  },
  work: async (a, f) => {
    await db.query("BEGIN");
    try {
      const r = await forTenant(db, a, f);
      await db.query("COMMIT");
      return r;
    } catch (e) {
      await db.query("ROLLBACK");
      throw e;
    }
  },
};
try {
  await indexSamples({
    a: { userId: "indexer", orgId: process.argv[2], role: "admin" },
    io,
  });
} finally {
  await db.end();
}
