import { DatabaseSync } from "node:sqlite";
import { authFor } from "./src/auth.ts";
export const auth = authFor(
  new DatabaseSync(":memory:"),
  "http://localhost:8787",
  crypto.randomUUID(),
);
