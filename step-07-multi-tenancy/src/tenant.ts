export type TenantEnvelope = {
  orgId: string;
  userId: string;
  requestId: string;
};
export type Actor = TenantEnvelope & {
  role: "admin" | "member";
  tier: "shared" | "dedicated";
  scopes: string[];
};
export type Row = Record<string, unknown>;
export type Db = {
  query: (sql: string, values?: unknown[]) => Promise<{ rows: Row[] }>;
};
export type Work = <T>(actor: Actor, fn: (db: Db) => Promise<T>) => Promise<T>;
export const key = (a: Pick<Actor, "orgId">, ...parts: string[]) =>
  ["org", a.orgId, ...parts].map(encodeURIComponent).join(":");
export const tenantKey = key;
export const tenantObjectName = (a: Actor) => key(a, "user", a.userId);
export const envelope = (a: Actor): TenantEnvelope => ({
  orgId: a.orgId,
  userId: a.userId,
  requestId: a.requestId,
});
export class Problem extends Error {}
export const fail = (why: string): never => {
  throw new Problem(why);
};
export function need(
  value: unknown,
  reason = "Record unavailable. Check the ID in this company.",
): asserts value {
  if (!value) fail(reason);
}
export const admin = (a: Actor) =>
  need(a.role === "admin", "403 • Company admin access required.");
export const guest: Actor = {
  orgId: "practice",
  userId: "visitor",
  requestId: "practice",
  role: "member",
  tier: "shared",
  scopes: ["sales:read", "sales:write"],
};
export const membershipSql = `SELECT m.role,COALESCE(t.tier,'shared') AS tier FROM member m LEFT JOIN tenants t ON t.org_id=m.organizationId WHERE m.organizationId=? AND m.userId=?`;
export type Member = { id: string; name: string; email: string; role: string };
export interface Identity {
  resolve: (e: TenantEnvelope, scopes?: string[]) => Promise<Actor | null>;
  members: (a: Actor) => Promise<Member[]>;
  companies: (user: string) => Promise<Row[]>;
  invite: (a: Actor, email: string) => Promise<void>;
  remove: (a: Actor, member: string) => Promise<void>;
}
export interface KV {
  get(k: string): Promise<string | null>;
  put(k: string, v: string): Promise<void>;
  delete(k: string): Promise<void>;
  keys(prefix: string): Promise<string[]>;
}
export interface Line {
  product: string;
  quantity: number;
}
export type Draft = {
  items: Line[];
  customer: string;
  version: string;
  expires: number;
};
export type Message = TenantEnvelope & {
  kind: "import" | "event" | "report";
  id: string;
  offset?: number;
  rows?: string[];
};
export interface State {
  consume: (
    max: number,
    amount: number,
    period: string,
  ) => Promise<{ ok: boolean; used: number }>;
  draft: (
    op: "add" | "show" | "clear",
    customer?: string,
    item?: Line,
    expected?: string,
  ) => Promise<Draft>;
  useOnce: (id: string) => Promise<boolean>;
}
export interface Services {
  kv: KV;
  ids: Identity;
  work: Work;
  embed: (text: string) => Promise<number[]>;
  state: (name: string) => State;
  emit: (message: Message) => Promise<void>;
  signal: (
    id: string,
    type: "approve" | "confirm" | "stop",
    user: string,
  ) => Promise<void>;
  changed: () => void;
  guide: string;
  site: string;
  secret: string;
  widget: string;
  listed: boolean;
  checkout: (a: Actor, plan: string) => Promise<{ id: string; url: string }>;
  billLookup: (session: string, org?: string) => Promise<string | null>;
}
export type Session = { a: Actor; io: Services };
export async function forTenant<T>(
  db: Db,
  a: Actor,
  fn: (db: Db) => Promise<T>,
) {
  need(a.orgId && a.userId, "Sign in and choose a company.");
  await db.query("SET LOCAL ROLE stockroom07_connector");
  await db.query("SELECT set_config('app.tenant_id',$1,true)", [a.orgId]);
  return fn(db);
}
export async function active(
  io: Services,
  e: TenantEnvelope,
  privileged = false,
) {
  const a = await io.ids.resolve(e);
  need(
    a && (!privileged || a.role === "admin"),
    "403 • Membership or role changed.",
  );
  return a;
}
