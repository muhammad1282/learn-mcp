// Local-only exercise, uses test signatures made inside this process.
import { lab } from "../local/app.mjs";
import assert from "node:assert/strict";
const l = await lab();
try {
  const a = await l.actor();
  const plan = async () => {
    const { plan, used, max, active } = (await l.call(a, "get_my_plan"))
      .structuredContent;
    console.log({ plan, used, max, active });
    return plan;
  };
  await plan();
  const meter = l.io.state("org:cedar");
  await meter.consume(
    100,
    100,
    "month-" + new Date().toISOString().slice(0, 7),
  );
  const refusal = await l.call(a, "list_orders");
  assert.ok(refusal.isError);
  console.log("Blocked at limit", refusal.content[0].text);
  const { session } = (await l.call(a, "upgrade_plan", { plan: "team" }))
    .structuredContent;
  const body = JSON.stringify({
    type: "checkout.session.completed",
    livemode: false,
    id: "evt_demo",
    created: 1234,
    data: {
      object: { id: session, subscription: "sub_demo", payment_status: "paid" },
    },
  });
  const reply = await l.request(
    new Request(l.io.site + "/stripe", {
      method: "POST",
      headers: { "stripe-signature": l.sign(body) },
      body,
    }),
  );
  assert.equal((await reply.json()).applied, true);
  assert.equal(await plan(), "team");
  assert.ok((await l.call(a, "list_orders")).structuredContent.rows.length);
  console.log(
    "PASS local test checkout restored access. No Stripe network request.",
  );
} finally {
  await l.close();
}
