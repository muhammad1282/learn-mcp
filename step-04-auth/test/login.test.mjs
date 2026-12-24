import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import test from "node:test";

const html = await readFile(new URL("../src/login.html", import.meta.url), "utf8");
const script = html.split("<script>")[1].split("</script>")[0];

function page(search, status, payload) {
  const fields = {
    form: [{value:"staff@example.invalid"}, {value:"dummy"}],
    "#companyLogin": {}, "#status": {}
  };
  const calls = [], redirects = [];
  runInNewContext(script, {
    document: {querySelector: key => fields[key]},
    location: {pathname:"/login", search, assign: url => redirects.push(url)},
    URLSearchParams,
    fetch: async (path, options) => {
      calls.push({path, body:JSON.parse(options.body)});
      return Response.json(payload, {status});
    }
  });
  return {
    calls, redirects,
    async submit() {
      fields.form.onsubmit({preventDefault(){}});
      await new Promise(resolve => setImmediate(resolve));
      return fields["#status"].textContent;
    }
  };
}

test("expired connector never sends credentials", async () => {
  const p = page("?sig=test&exp=1", 200, {});
  assert.match(await p.submit(), /Connection expired/);
  assert.equal(p.calls.length, 0);
});
test("fresh login preserves the signed request and follows the company redirect", async () => {
  const query = "sig=test&exp=4102444800&state=a%2Bb";
  const p = page("?" + query, 200, {url:"/choose?state=a%2Bb"});
  await p.submit();
  assert.equal(p.calls[0].path, "/api/auth/sign-in/email");
  assert.equal(p.calls[0].body.oauth_query, query);
  assert.deepEqual(p.redirects, ["/choose?state=a%2Bb"]);
});
for (const [status, code, expected] of [
  [401, "INVALID_EMAIL_OR_PASSWORD", /password rejected/],
  [429, "", /Too many attempts/],
  [500, "", /Request failed \(500\)/]
]) {
  test("login error " + status + " does not expose server details", async () => {
    const p = page("", status, {code, message:"private detail"});
    const message = await p.submit();
    assert.match(message, expected);
    assert.doesNotMatch(message, /private detail|membership/);
    assert.equal(p.redirects.length, 0);
  });
}
