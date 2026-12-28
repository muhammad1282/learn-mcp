import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const step = process.argv[2];
const base = new URL(
  {
    17: "../step-17-testing-and-observability/",
    18: "../step-18-deploy-and-test/",
    19: "../step-19-generative-ui-dashboard/",
    20: "../step-20-billing-and-distribution/",
  }[step] ??
    (() => {
      throw Error("Choose step 17, 18, 19 or 20");
    })(),
  import.meta.url,
);
const { lab } = await import(new URL("local/app.mjs", base));

const l = await lab();
const cents = (n) => Math.round(Number(n) * 100);
const total = (rows) =>
  rows.reduce((v, r) => v + cents(r.unit_price) * r.quantity, 0);
const descending = (a, b) => (a === b ? 0 : a > b ? -1 : 1);
const results = [];
function check(label, expected, observed) {
  assert.deepEqual(observed, expected, label);
  results.push({ label, expected, observed });
}
try {
  const cedar = await l.actor(),
    river = await l.actor("river", "rida");
  // Read independent raw rows. Do all joins, grouping and arithmetic here.
  async function snapshot(actor) {
    return l.io.work(actor, async (db) => {
      const get = async (table) =>
        (
          await db.query(
            "SELECT *, " +
              (table === "orders" ? "sold::text" : "NULL") +
              " AS day FROM " +
              table +
              " WHERE org_id=$1",
            [actor.orgId],
          )
        ).rows;
      const orders = await get("orders"),
        products = await get("products"),
        customers = await get("customers");
      return (await get("order_items")).map((i) => {
        const o = orders.find((o) => o.order_id === i.order_id);
        const customer = customers.find((c) => c.customer_id === o.customer_id);
        return {
          ...i,
          day: o.day,
          customer: customer.name,
          city: customer.city,
          product: products.find((p) => p.product_id === i.product_id).name,
        };
      });
    });
  }
  const c = await snapshot(cedar),
    r = await snapshot(river);
  const year = c.filter((i) => i.day.startsWith("2026-"));
  const rank = (rows, key) =>
    Array.from(
      Map.groupBy(rows, (i) => i[key]),
      ([label, items]) => [label, total(items)],
    ).sort(([a, x], [b, y]) => y - x || -descending(a, b));
  const leaders = (rows) => rows.filter((row) => row[1] === rows[0][1]);
  const ordered = [...new Map(c.map((i) => [i.order_id, i])).values()].sort(
    (a, b) => descending(a.day, b.day) || descending(a.order_id, b.order_id),
  );
  const jan = total(year.filter((i) => i.day.startsWith("2026-01")));
  const products = rank(year, "product").slice(0, 3),
    customers = leaders(rank(c, "customer"));
  const cities = rank(r, "city").sort(([a], [b]) => -descending(a, b));
  const ids = (rows) => rows.map((i) => i.order_id);
  const jan31 = ids(ordered.filter((i) => i.day === "2026-01-31"));
  const p3 = new Set(ids(year.filter((i) => i.product_id === "P3"))).size;
  const multi = ordered.find(
    (i) => c.filter((j) => j.order_id === i.order_id).length === 2,
  );
  assert.ok(multi);
  assert.ok(ordered[0].day < "2099-01-01");
  const call = async (name, args, actor = cedar) => {
    const response = await l.call(actor, name, args);
    assert.ok(response.structuredContent, JSON.stringify(response.content));
    return response.structuredContent;
  };
  const groups = async (question, actor = cedar, year) =>
    (
      await call("answer_business_question", { question, year }, actor)
    ).rows.map((x) => [x.label, cents(x.amount)]);
  const list = (args) => call("list_orders", args);
  const month = (await groups("monthly_revenue", cedar, 2026)).find(
    ([key]) => key === "2026-01",
  )[1];
  check("January cents", jan, month);
  assert.throws(() => assert.equal(month, jan + 1), assert.AssertionError);
  check(
    "Top products",
    products,
    await groups("top_products", cedar, 2026).then((rows) => rows.slice(0, 3)),
  );
  check("Top customers", customers, leaders(await groups("top_customers")));
  check(
    "January 31",
    jan31,
    (await list({ from: "2026-01-31", to: "2026-01-31" })).rows.map(
      (i) => i.id,
    ),
  );
  check(
    "Beyond seed",
    [],
    (await list({ from: "2099-01-01", to: "2099-12-31" })).rows,
  );
  let page = await list({ limit: 2 });
  assert.ok(page.next);
  const second = await list({ limit: 2, cursor: page.next });
  check(
    "Two pages",
    ids(ordered.slice(0, 4)),
    [...page.rows, ...second.rows].map((x) => x.id),
  );
  const all = [];
  let cursor;
  do {
    page = await list({ limit: 25, cursor });
    all.push(...page.rows);
    cursor = page.next;
    assert.ok(all.length <= ordered.length && (!cursor || page.rows.length));
  } while (cursor);
  check(
    "Full pagination",
    true,
    JSON.stringify(ids(ordered)) === JSON.stringify(all.map((x) => x.id)),
  );
  const detail = await call("get_order", { id: multi.order_id });
  const expected = total(c.filter((i) => i.order_id === multi.order_id));
  check(
    "Line and list cents " + multi.order_id,
    [expected, expected],
    [
      total(detail.rows),
      cents(all.find((i) => i.id === multi.order_id).amount),
    ],
  );
  check(
    "P3 orders",
    p3,
    (
      await call("answer_business_question", {
        question: "top_products",
        year: 2026,
      })
    ).rows.find(
      (x) => x.label === year.find((i) => i.product_id === "P3").product,
    ).orders,
  );
  check("River city cents", cities, await groups("sales_by_city", river));
  if (Number(step) >= 19) {
    const widgets = JSON.parse(
      await readFile(new URL("evals/widgets.json", base), "utf8"),
    );
    assert.equal(widgets.length, 20);
    for (const { id, tool, args, widget } of widgets) {
      let result = await call(tool, args);
      if (result.pending) {
        assert.ok(
          ["start_sales_report", "generate_sales_report"].includes(tool),
        );
        result = await call(tool, {
          ...args,
          confirmation: result.confirmation,
          word: result.expected,
        });
      }
      check(id, widget, result.screen);
      if (widget === "dashboard") {
        const subset = c.filter((i) => i.day.startsWith(result.year + "-"));
        assert.equal(result.year, args.year ?? 2026);
        assert.equal(cents(result.revenue), total(subset));
        assert.equal(result.orders, new Set(ids(subset)).size);
      }
    }
  }
  // Add the unique order after the fixed-snapshot comparisons.
  const args = { customer: "C1", items: [{ product: "P1", quantity: 1 }] };
  const prompt = await call("create_order", args);
  const { id } = await call("create_order", {
    ...args,
    confirmation: prompt.confirmation,
    word: prompt.expected,
  });
  assert.equal((await call("get_order", { id })).rows[0].order_id, id);
  const refusal = await l.call(river, "get_order", { id });
  assert.ok(refusal.isError);
  assert.match(refusal.content[0].text, /Record unavailable/);
  check("Cross-company", true, refusal.isError);
  console.log(JSON.stringify(results));
} finally {
  await l.close();
}
