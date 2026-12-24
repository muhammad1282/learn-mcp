// Public signing keys from https://chatgpt.com/oauth/jwks.json. Refresh on rotation.
const chatgptKeys = {
  keys: [
    {
      kty: "RSA",
      kid: "cimd-20260428030119",
      use: "sig",
      alg: "RS256",
      n: "y09nMyYX6LhSgS3YmbLOZrFoR8SffxG0kM5gQ5PKpHVMzbAu__-7rf0_Q_pwhVa9vxJzv3cRkGnXKNWKOHDdEXp8YFPVUql4NcDjDdS_0w0uos8gazoa7Td47qVquxOsG3861l8oKEh-E4r5C_6w6Sx0Rl2WEEs2-dmvn3fwH9PkLCQOo4tsNAEnrW_ge2vQE-pFo-kJp5QRRiX2w0YvaMFtIfEvNbdPSJ3xd7NbGrvRt279HrxgDLGUvpbeWrCsp3D7HdR2QZn-9MZp7CHPlMGtFgN9aIB4Guf7qYlRiC3Ja0ZI22jSMct6xrI-90XX4AK2FhiWmYOmjV_2d3vEVw",
      e: "AQAB",
    },
  ],
};

// Public metadata reviewed at the two client IDs below. Keep exact callbacks.
const grants = [
  "authorization_code",
  "refresh_token",
  "urn:ietf:params:oauth:grant-type:jwt-bearer",
];
const claude = "https://claude.ai/oauth/mcp-oauth-client-metadata";
const chatgpt = "https://chatgpt.com/oauth/client.json";
export const clients = {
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
    jwks: chatgptKeys,
  },
};
