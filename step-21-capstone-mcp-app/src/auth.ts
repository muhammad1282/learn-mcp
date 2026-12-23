import { betterAuth, type BetterAuthOptions } from "better-auth";
import { organization, jwt } from "better-auth/plugins";
import { mcp } from "@better-auth/mcp";
import { cimd } from "@better-auth/cimd";

// Public metadata reviewed at the two client IDs below. Keep exact callbacks.
const grants = [
  "authorization_code",
  "refresh_token",
  "urn:ietf:params:oauth:grant-type:jwt-bearer",
];
const claude = "https://claude.ai/oauth/mcp-oauth-client-metadata";
const chatgpt = "https://chatgpt.com/oauth/client.json";
const clients = {
  [claude]: {
    client_id: claude,
    client_name: "Claude",
    client_uri: "https://claude.ai",
    redirect_uris: ["https://claude.ai/api/mcp/auth_callback"],
    grant_types: grants,
    response_types: ["code"],
    token_endpoint_auth_method: "none",
  },
  [chatgpt]: {
    client_id: chatgpt,
    client_name: "ChatGPT",
    client_uri: "https://chatgpt.com/",
    client_ip_ranges_uri: "https://openai.com/chatgpt-connectors-oauth.json",
    logo_uri: "https://persistent.oaistatic.com/sonic/misc/openai-logo.png",
    redirect_uris: ["https://chatgpt.com/connector_platform_oauth_redirect"],
    grant_types: grants,
    response_types: ["code"],
    token_endpoint_auth_method: "private_key_jwt",
    token_endpoint_auth_methods_supported: ["none", "private_key_jwt"],
    token_endpoint_auth_signing_alg: "RS256",
    jwks_uri: "https://chatgpt.com/oauth/jwks.json",
  },
};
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
  const scopes = ["openid", "offline_access", "rehearsal"];
  return betterAuth({
    baseURL: origin,
    database,
    secret,
    trustedOrigins: [origin],
    disabledPaths: ["/token"],
    emailAndPassword: { enabled: true, disableSignUp: true },
    plugins: [
      organization({ allowUserToCreateOrganization: false }),
      jwt({ disableSettingJwtHeader: true }),
      mcp({
        resource: origin + "/mcp",
        loginPage: "/login",
        consentPage: "/consent",
        scopes,
        allowDynamicClientRegistration: true,
        allowUnauthenticatedClientRegistration: true,
        clientRegistrationDefaultScopes: scopes,
      }),
      cimd({
        metadataProfile: "mcp-2026-07-28",
        async fetchClientMetadataResource(input, init) {
          const url = input instanceof Request ? input.url : String(input);
          // Better Auth also uses this hook to verify signed ChatGPT requests.
          if (url === "https://chatgpt.com/oauth/jwks.json")
            return fetch("https://chatgpt.com/oauth/jwks.json", {
              redirect: "error",
              signal: init?.signal,
            });
          if (!url.startsWith("https://") || !Object.hasOwn(pinned, url))
            return new Response(null, { status: 404 });
          return Response.json(pinned[url]);
        },
      }),
    ],
  });
}
export type Auth = ReturnType<typeof authFor>;
