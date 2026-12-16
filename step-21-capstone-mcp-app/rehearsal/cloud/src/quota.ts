import { DurableObject } from "cloudflare:workers";
export class PracticeLimit extends DurableObject {
  async take() {
    const now = Date.now();
    return this.ctx.storage.transactionSync(() => {
      const sql = this.ctx.storage.sql;
      sql.exec(
        "CREATE TABLE IF NOT EXISTS quota(id INTEGER PRIMARY KEY, started INTEGER, used INTEGER)",
      );
      const row = sql
        .exec(
          "INSERT INTO quota VALUES(1,?,1) ON CONFLICT(id) DO UPDATE SET used=CASE WHEN excluded.started-started<60000 THEN used+1 ELSE 1 END,started=CASE WHEN excluded.started-started<60000 THEN started ELSE excluded.started END RETURNING used",
          now,
        )
        .one();
      return Number(row.used) <= 60;
    });
  }
}
