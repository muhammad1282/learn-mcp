// Only application-generated SQL reaches this adapter. Values stay bound.
const prefix = "s15_";
const tables = new Set([
  "user", "session", "account", "verification", "ssoProvider", "organization",
  "member", "invitation", "jwks", "oauthClient", "oauthResource",
  "oauthClientResource", "oauthRefreshToken", "oauthAccessToken",
  "oauthConsent", "oauthClientAssertion", "tenants", "billing_lookup",
]);
export function scopedSQL(sql: string) {
  // jwks is both a table and an oauthClient column. Only qualify relations.
  return sql.replace(/(\b(?:FROM|JOIN|INTO|UPDATE)\s+|(?="\w+"\.))("?)((?:[a-zA-Z_]+))\2(?=\s|\.|\(|\)|;|$)/gi,
    (part, clause, quote, name) => {
      if (!clause && !part.startsWith('"')) return part;
      return tables.has(name) ? clause + quote + prefix + name + quote : part;
    });
}
export function scopedLogin(db: D1Database): D1Database {
  return new Proxy(db, {
    get(target, key) {
      if (key === "prepare") return (sql: string) => target.prepare(scopedSQL(sql));
      if (key === "exec" || key === "withSession" || key === "dump")
        throw new Error("Use prepared login queries only");
      const value = Reflect.get(target, key, target);
      return typeof value === "function" && key !== "constructor" ? value.bind(target) : value;
    },
  });
}
