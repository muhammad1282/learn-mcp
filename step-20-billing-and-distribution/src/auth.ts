import { clients } from "./clients.ts";
import { betterAuth, type BetterAuthOptions } from "better-auth";
import { sso } from "@better-auth/sso";
import { organization, jwt } from "better-auth/plugins";
import { mcp } from "@better-auth/mcp";
import { cimd } from "@better-auth/cimd";

// Operators may pin reviewed client metadata by exact URL. Never perform a
// network fetch to a client-supplied URL from a Worker.
export function authFor(
  database: BetterAuthOptions["database"],
  origin: string,
  secret: string,
  pinned: Record<string, object> = clients,
) {
  if (!database || secret.length < 32)
    throw Error("Authentication configuration missing");
  const scopes = ["openid", "offline_access", "sales:read", "sales:write"];
  return betterAuth({
    baseURL: origin,
    database,
    secret,
    trustedOrigins: [origin],
    disabledPaths: ["/token"],
    emailAndPassword: { enabled: true, disableSignUp: true },
    databaseHooks: {
      user: {
        create: {
          after: async (user, ctx) => {
            if (!ctx) return;
            const id = crypto.randomUUID();
            const org = await ctx.context.adapter.create({
              model: "organization",
              data: {
                name: "My workspace",
                slug: "personal-" + id,
                createdAt: new Date(),
              },
            });
            await ctx.context.adapter.create({
              model: "member",
              data: {
                organizationId: org.id,
                userId: user.id,
                role: "owner",
                createdAt: new Date(),
              },
            });
          },
        },
      },
    },
    plugins: [
      sso({
        organizationProvisioning: { disabled: false, defaultRole: "member" },
      }),
      organization({ allowUserToCreateOrganization: false }),
      jwt({ disableSettingJwtHeader: true }),
      mcp({
        resource: origin + "/mcp",
        loginPage: "/login",
        consentPage: "/consent",
        scopes,
        postLogin: {
          page: "/choose",
          shouldRedirect: async ({ isContinuation }) => !isContinuation,
          consentReferenceId: async ({ session }) =>
            typeof session.activeOrganizationId === "string"
              ? session.activeOrganizationId
              : undefined,
        },
        customAccessTokenClaims: async ({ referenceId }) => ({
          org: referenceId,
        }),
        allowDynamicClientRegistration: true,
        allowUnauthenticatedClientRegistration: true,
        clientRegistrationDefaultScopes: scopes,
      }),
      cimd({
        metadataProfile: "mcp-2026-07-28",
        async fetchClientMetadataResource(input) {
          const url = input instanceof Request ? input.url : String(input);
          if (!url.startsWith("https://") || !Object.hasOwn(pinned, url))
            return new Response(null, { status: 404 });
          return Response.json(pinned[url]);
        },
      }),
    ],
  });
}
export type Auth = ReturnType<typeof authFor>;
