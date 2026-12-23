import { Client } from "pg";
import { migrate, seed } from "../local/migrations.mjs";
const urls = [
  process.env.OWNER_DATABASE_URL,
  process.env.OWNER_ENTERPRISE_URL,
].filter(Boolean);
if (!urls.length)
  throw Error(
    "Supply the reviewed migration owner URL for an empty branch first.",
  );
for (const url of urls) {
  const db = new Client({ connectionString: url });
  db.on("error", () => console.warn("Database disconnected"));
  await db.connect();
  try {
    await migrate(db);
    await seed(db, process.argv[2]);
  } finally {
    await db.end();
  }
}
