import type { Auth } from "./auth.ts";
import { admin, need, type Identity, type Actor, type Row } from "./tenant.ts";

export function directory(
  auth: Auth,
  tiers: (org: string) => Promise<Row | undefined>,
): Identity {
  const adapter = async () => (await auth.$context).adapter;
  async function get(model: string, fields: Record<string, string>) {
    const db = await adapter();
    return db.findMany<Row>({
      model,
      where: Object.entries(fields).map(([field, value]) => ({ field, value })),
    });
  }
  return {
    async resolve(e, scopes = ["sales:read", "sales:write"]) {
      const rows = await get("member", {
        organizationId: e.orgId,
        userId: e.userId,
      });
      if (
        rows.length !== 1 ||
        !["owner", "admin", "member"].includes(String(rows[0].role))
      )
        return null;
      const t = await tiers(e.orgId);
      if (
        t &&
        !(
          (t.tier === "dedicated" && t.binding_name === "ENTERPRISE") ||
          (t.tier === "shared" && t.binding_name === "SHARED")
        )
      )
        return null;
      const a: Actor = {
        orgId: e.orgId,
        userId: e.userId,
        requestId: e.requestId,
        role: rows[0].role === "member" ? "member" : "admin",
        tier: t?.tier === "dedicated" ? "dedicated" : "shared",
        scopes,
      };
      return a;
    },
    async companies(user) {
      const rows = await get("member", { userId: user });
      return Promise.all(
        rows.map(async (m) => {
          const org = (
            await get("organization", { id: String(m.organizationId) })
          )[0];
          return { name: org?.name, id: org?.id, role: m.role };
        }),
      );
    },
    async members(a) {
      admin(a);
      return await Promise.all(
        (await get("member", { organizationId: a.orgId })).map(async (m) => {
          const u = (await get("user", { id: String(m.userId) }))[0];
          return {
            id: String(m.id),
            name: String(u.name),
            email: String(u.email),
            role: String(m.role),
          };
        }),
      );
    },
    async invite(a, email) {
      admin(a);
      const db = await adapter();
      await db.create({
        model: "invitation",
        data: {
          organizationId: a.orgId,
          email: email.toLowerCase(),
          role: "member",
          status: "pending",
          inviterId: a.userId,
          createdAt: new Date(),
          expiresAt: new Date(Date.now() + 86400000),
        },
      });
    },
    async remove(a, id) {
      admin(a);
      const rows = await get("member", { id, organizationId: a.orgId });
      need(
        rows.length === 1 &&
          rows[0].role === "member" &&
          rows[0].userId !== a.userId,
      );
      const db = await adapter();
      await db.delete({
        model: "member",
        where: [
          { field: "organizationId", value: a.orgId },
          { field: "id", value: id },
          { field: "role", value: "member" },
        ],
      });
    },
  };
}
export async function invitation(auth: Auth, email: string, id?: string) {
  const db = (await auth.$context).adapter;
  const pending = (
    await db.findMany<Row>({
      model: "invitation",
      where: [
        { field: "email", value: email.toLowerCase() },
        { field: "status", value: "pending" },
      ],
    })
  ).filter((x) => +new Date(String(x.expiresAt)) > Date.now());
  if (id)
    need(
      pending.some((x) => x.id === id),
      "Invitation unavailable.",
    );
  return pending.map((x) => ({ id: x.id, organization: x.organizationId }));
}
