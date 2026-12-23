import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
export function flow(lab) {
  const origin = lab.io.site;
  const req = (path, opts = {}) =>
    lab.request(
      new Request(origin + path, {
        ...opts,
        headers: { host: "127.0.0.1:4513", ...opts.headers },
      }),
    );
  const post = (path, obj, cookie = "") =>
    req(path, {
      method: "POST",
      headers: { "content-type": "application/json", origin, cookie },
      body: JSON.stringify(obj),
    });
  async function login(index) {
    const { email, password } = lab.accounts[index];
    const r = await post("/api/auth/sign-in/email", { email, password });
    assert.equal(r.status, 200);
    return r.headers
      .getSetCookie()
      .map((s) => s.split(";")[0])
      .join("; ");
  }

  async function access(cookie, company = "cedar") {
    const redirect_uri = "https://client.example/callback";
    const registration = await post("/api/auth/oauth2/register", {
      client_name: "Stockroom lab",
      redirect_uris: [redirect_uri],
      token_endpoint_auth_method: "none",
      grant_types: ["authorization_code"],
      response_types: ["code"],
      scope: "sales:read sales:write",
    });
    const client = await registration.json();
    assert.ok(
      client.client_id,
      "registration " +
        registration.status +
        " " +
        (client.error_description ?? client.message ?? ""),
    );
    const verifier = randomBytes(48).toString("base64url");
    const params = new URLSearchParams({
      client_id: client.client_id,
      response_type: "code",
      scope: "sales:read sales:write",
      resource: origin + "/mcp",
      redirect_uri,
      state: crypto.randomUUID(),
      code_challenge: createHash("sha256").update(verifier).digest("base64url"),
      code_challenge_method: "S256",
    });
    const auth = await req("/api/auth/oauth2/authorize?" + params, {
      headers: { cookie: cookie || "", accept: "text/html" },
    });
    // A fetch client can receive a JSON redirect where a browser gets 302.
    let location = auth.headers.get("location");
    if (
      !location &&
      auth.ok &&
      auth.headers.get("content-type")?.includes("application/json")
    ) {
      const result = await auth.json();
      location = result.url ?? result.redirect_uri;
    }
    assert.ok(location, "no consent location " + auth.status);
    let consent = new URL(location, origin);
    assert.equal(consent.origin, origin);
    if (!cookie) {
      assert.equal(consent.pathname, "/login");
      const { email, password } = lab.accounts[0];
      const sign = await post("/api/auth/sign-in/email", {
        email,
        password,
        oauth_query: consent.searchParams.toString(),
      });
      const data = await sign.json();
      assert.ok(
        data.url || data.redirect_uri,
        "login failed to resume authorization " + Object.keys(data),
      );
      consent = new URL(data.url || data.redirect_uri, origin);
      cookie = sign.headers
        .getSetCookie()
        .map((s) => s.split(";")[0])
        .join("; ");
    }
    assert.equal(consent.origin, origin);
    assert.equal(consent.pathname, "/choose");
    const chosen = await post("/company", { id: company }, cookie);
    assert.equal(chosen.status, 200, "company");
    const next = await post(
      "/api/auth/oauth2/continue",
      { postLogin: true, oauth_query: consent.searchParams.toString() },
      cookie,
    );
    const value = await next.json();
    assert.ok(
      value.url || value.redirect_uri,
      "company selection HTTP " + next.status,
    );
    consent = new URL(value.url || value.redirect_uri, origin);
    assert.equal(consent.origin, origin);
    assert.equal(consent.pathname, "/consent");
    const allow = await post(
      "/api/auth/oauth2/consent",
      { oauth_query: consent.searchParams.toString(), accept: true },
      cookie,
    );
    const reply = await allow.json();
    assert.ok(
      reply.url || reply.redirect_uri,
      "consent " + allow.status + " " + Object.keys(reply),
    );
    const callback = new URL(reply.url || reply.redirect_uri);
    assert.equal(callback.origin + callback.pathname, redirect_uri);
    assert.equal(callback.searchParams.get("state"), params.get("state"));
    const code = callback.searchParams.get("code");
    assert.ok(code);
    const exchange = await req("/api/auth/oauth2/token", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        client_id: client.client_id,
        redirect_uri,
        code_verifier: verifier,
        resource: origin + "/mcp",
      }),
    });
    const token = await exchange.json();
    assert.ok(
      token.access_token,
      "exchange " + exchange.status + " " + token.error_description,
    );
    return token.access_token;
  }
  async function rpc(token, method, params = {}) {
    const r = await req("/mcp", {
      method: "POST",
      headers: {
        authorization: "Bearer " + token,
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
    });
    assert.equal(r.status, 200, method + " HTTP " + r.status);
    const text = await r.text(),
      raw = text.startsWith("{")
        ? text
        : text
            .split("\n")
            .filter((l) => l.startsWith("data:"))
            .at(-1)
            ?.slice(5);
    const doc = JSON.parse(raw);
    assert.ok(!doc.error, method + " " + doc.error?.message);
    return doc.result;
  }

  return { access, rpc, login, req, post };
}
