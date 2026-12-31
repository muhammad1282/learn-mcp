import { z } from "zod";
import {
  need,
  type Actor,
  type Db,
  type Session,
  type Line,
} from "./tenant.ts";
import type { Register } from "./register.ts";
import { recordEvents } from "./events.ts";
const dimensions = {
  monthly_revenue: "to_char(o.sold,'YYYY-MM')",
  top_products: "p.name",
  top_customers: "c.name",
  sales_by_city: "c.city",
  sales_by_category: "p.category",
  daily_revenue: "o.sold::text",
  quarterly_sales: "to_char(o.sold,'YYYY-Q')",
  weekday_sales: "to_char(o.sold,'Dy')",
  orders_by_year: "to_char(o.sold,'YYYY')",
  price_bands:
    "CASE WHEN i.unit_price<10 THEN 'Under 10' ELSE '10 or more' END",
};
export const question = z.enum(
  Object.keys(dimensions) as [
    keyof typeof dimensions,
    ...(keyof typeof dimensions)[],
  ],
);
const join = `FROM orders o JOIN order_items i USING(org_id,order_id) JOIN products p ON p.org_id=o.org_id AND p.product_id=i.product_id JOIN customers c ON c.org_id=o.org_id AND c.customer_id=o.customer_id`;
export async function summary(
  db: Db,
  a: Actor,
  q: keyof typeof dimensions,
  year?: number,
) {
  const label = dimensions[q];
  need(label);
  const sort = q.startsWith("top_") ? "amount DESC,label" : "label";
  return (
    await db.query(
      `SELECT ${label} AS label,sum(i.quantity*i.unit_price)::float AS amount,count(DISTINCT o.order_id)::int AS orders,sum(i.quantity)::int AS units ${join}
 WHERE o.org_id=$1 AND ($2::int IS NULL OR extract(year FROM o.sold)=$2)
 GROUP BY 1 ORDER BY ${sort} LIMIT 36`,
      [a.orgId, year ?? null],
    )
  ).rows;
}
export const item = z.strictObject({
  product: z.string().regex(/^P[1-9][0-9]{0,5}$/),
  quantity: z.int().min(1).max(10000),
});
export const customer = z.string().regex(/^C[1-9][0-9]{0,5}$/);
const year = z.int().min(2000).max(2100);
export const groups = {
  month: "monthly_revenue",
  product: "top_products",
  customer: "top_customers",
} as const;
export async function insertOrder(
  db: Db,
  a: Actor,
  buyer: string,
  items: Line[],
  id: string,
) {
  const ids = items.map((l) => l.product);
  need(
    items.length > 0 && new Set(ids).size === items.length,
    "Use one line per product.",
  );
  const products = (
    await db.query(
      "SELECT product_id,price FROM products WHERE org_id=$1 AND product_id=ANY($2::text[])",
      [a.orgId, ids],
    )
  ).rows;
  need(
    products.length === items.length &&
      (
        await db.query(
          "SELECT 1 FROM customers WHERE org_id=$1 AND customer_id=$2",
          [a.orgId, buyer],
        )
      ).rows.length,
    "Unknown product or customer. Use list_catalog.",
  );
  const config = (
    await db.query(
      "SELECT threshold FROM settings WHERE org_id=$1 FOR UPDATE",
      [a.orgId],
    )
  ).rows[0];
  const inserted = (
    await db.query(
      "INSERT INTO orders(org_id,order_id,customer_id,sold) VALUES ($1,$2,$3,current_date) ON CONFLICT DO NOTHING RETURNING order_id",
      [a.orgId, id, buyer],
    )
  ).rows;
  if (!inserted.length) return { id, duplicate: true };
  let cents = 0;
  for (const { product, quantity } of items) {
    const price = Number(products.find((p) => p.product_id === product)!.price);
    cents += Math.round(price * 100) * quantity;
    await db.query(
      "INSERT INTO order_items(org_id,order_id,product_id,quantity,unit_price) VALUES ($1,$2,$3,$4,$5)",
      [a.orgId, id, product, quantity, price],
    );
  }
  await recordEvents(db, a, id, cents / 100, Number(config?.threshold ?? 5000));
  return { id, total: cents / 100 };
}
export function sales(s: Session, add: Register) {
  const { a, io } = s;
  add(
    "describe_schema",
    "Explain the five normalized sales tables, columns and composite keys.",
    {},
    async () => ({
      tables: [
        "customers(customer_id, name, email, city)",
        "categories(name)",
        "products(product_id, name, category → categories, price)",
        "orders(order_id, customer_id → customers, sold)",
        "order_items(order_id → orders, product_id → products, quantity, unit_price)",
      ],
      keys: "Every key starts with org_id. The line key ends in order_id and product_id. Prices are snapshots.",
    }),
  );
  add(
    "answer_business_question",
    "Use for specific analyses such as city or quarter. For overall business performance use sales_dashboard. For buyer revenue comparisons use get_sales_summary with customer. Grouped sales amounts and units only, up to 36 groups.",
    { question, year: year.optional() },
    (p) =>
      io.work(a, async (db) => ({
        rows: await summary(db, a, p.question, p.year),
      })),
  );
  add(
    "compare_designs",
    "Explain duplicated cities and missing items in the original spreadsheet versus normalized order lines.",
    {},
    () =>
      io.work(a, async (db) => {
        const old = await db.query(
          "SELECT count(*)::int AS rows,count(DISTINCT city)::int AS cities,sum(quantity*unit_price)::float AS revenue FROM staging.flat_sales WHERE org_id=$1",
          [a.orgId],
        );
        const now = await db.query(
          "SELECT count(*)::int AS rows,count(DISTINCT c.city)::int AS cities,sum(i.quantity*i.unit_price)::float AS revenue FROM orders o JOIN order_items i USING(org_id,order_id) JOIN customers c USING(org_id,customer_id) WHERE o.org_id=$1",
          [a.orgId],
        );
        return {
          spreadsheet: old.rows[0],
          normalized: now.rows[0],
          explanation:
            "A repeated address was edited on one row. Each comma-separated product now has a separate price and line. New orders affect current values only.",
        };
      }),
  );
  add(
    "list_catalog",
    "Get product and customer codes to use in an order form.",
    {},
    () =>
      io.work(a, async (db) => ({
        products: (
          await db.query(
            "SELECT product_id,name,price FROM products WHERE org_id=$1 ORDER BY product_id LIMIT 50",
            [a.orgId],
          )
        ).rows,
        customers: (
          await db.query(
            "SELECT customer_id,name FROM customers WHERE org_id=$1 ORDER BY customer_id LIMIT 50",
            [a.orgId],
          )
        ).rows,
      })),
  );
  add(
    "list_orders",
    "Show an orders table. Filter by date, customer or product. Pass next as cursor for the following page. For totals across all filtered orders use matchingAmount and matchingCount once, never sum page totals or infer totals from a limited page.",
    {
      from: z.iso.date().optional(),
      to: z.iso.date().optional(),
      customer: customer.optional(),
      product: item.shape.product.optional(),
      cursor: z
        .string()
        .max(160)
        .regex(/^\d{4}-\d\d-\d\d\|[a-zA-Z0-9-]+$/)
        .optional(),
      limit: z.int().min(1).max(25).default(8),
    },
    (p) =>
      io.work(a, async (db) => {
        need(
          !p.from || !p.to || p.from <= p.to,
          "Start date must precede the end.",
        );
        const [d, k] = p.cursor?.split("|") ?? [];
        const rows = (
          await db.query(
            `WITH filtered AS (SELECT o.order_id AS id,o.sold,c.name AS customer,sum(i.quantity*i.unit_price) AS amount
 FROM orders o JOIN order_items i USING(org_id,order_id) JOIN customers c USING(org_id,customer_id)
 WHERE o.org_id=$1 AND ($2::date IS NULL OR o.sold >=$2) AND ($3::date IS NULL OR o.sold <=$3)
 AND ($4::text IS NULL OR o.customer_id=$4) AND ($5::text IS NULL OR EXISTS(SELECT 1 FROM order_items j WHERE j.org_id=$1 AND j.order_id=o.order_id AND j.product_id=$5))
 GROUP BY o.order_id,o.sold,c.name),
 counted AS (SELECT *,count(*) OVER ()::int AS matched,sum(amount) OVER ()::text AS total FROM filtered)
 SELECT id,sold::text AS date,customer,amount::float AS amount,matched,total FROM counted
 WHERE ($6::date IS NULL OR (sold,id)<($6::date,$7::text))
 ORDER BY sold DESC,id DESC LIMIT $8`,
            [
              a.orgId,
              p.from ?? null,
              p.to ?? null,
              p.customer ?? null,
              p.product ?? null,
              d ?? null,
              k ?? null,
              p.limit + 1,
            ],
          )
        ).rows;
        const last = rows[p.limit - 1];
        return {
          rows: rows.slice(0, p.limit).map(({id,date,customer,amount}) => ({id,date,customer,amount})),
          matchingCount: rows[0]?.matched ?? (p.cursor ? null : 0),
          matchingAmount: rows[0]?.total ?? (p.cursor ? null : "0"),
          next: rows.length > p.limit ? last.date + "|" + last.id : null,
        };
      }),
    { screen: "orders" },
  );
  add(
    "get_order",
    "Read a single order and its line prices by exact order number.",
    { id: z.string().min(1).max(130) },
    (p) =>
      io.work(a, async (db) => {
        const result = await db.query(
          "SELECT o.order_id,o.customer_id,i.product_id,i.quantity,i.unit_price FROM orders o JOIN order_items i USING(org_id,order_id) WHERE o.org_id=$1 AND o.order_id=$2",
          [a.orgId, p.id],
        );
        need(result.rows.length);
        return { rows: result.rows };
      }),
    { screen: "orders" },
  );
  add(
    "get_sales_summary",
    "Compare buyers by revenue with group=customer. Show a chart with total sales by month, product or customer, with an optional year.",
    { group: z.enum(["month", "product", "customer"]), year: year.optional() },
    (p) =>
      io.work(a, async (db) => ({
        rows: await summary(db, a, groups[p.group], p.year),
      })),
    { screen: "chart" },
  );
  add(
    "create_order",
    "Record a new sale with a customer code and distinct products. Confirm quantities before submitting. Current prices are copied.",
    { customer, items: z.array(item).min(1).max(20) },
    (p) =>
      io.work(a, (db) =>
        insertOrder(db, a, p.customer, p.items, "SO-" + crypto.randomUUID()),
      ),
    { write: true, costly: true },
  );
  add(
    "open_order_form",
    "Call this immediately when the user wants to fill in a sale themselves. Opening the form saves nothing. Open an interactive form so the user can review products and quantities before saving an order.",
    {},
    () =>
      io.work(a, async (db) => ({
        products: (
          await db.query(
            "SELECT product_id,name,price FROM products WHERE org_id=$1 ORDER BY product_id LIMIT 50",
            [a.orgId],
          )
        ).rows,
        customers: (
          await db.query(
            "SELECT customer_id,name FROM customers WHERE org_id=$1 ORDER BY customer_id LIMIT 50",
            [a.orgId],
          )
        ).rows,
      })),
    { screen: "form" },
  );
  add(
    "sales_dashboard",
    "Use when asked how the business is doing overall. Open KPI cards, trend and best products together for a chosen year. Use for an overview or a performance review.",
    { year: year.default(2026) },
    (p) =>
      io.work(a, async (db) => {
        const rows = await summary(db, a, "monthly_revenue", p.year);
        return {
          year: p.year,
          rows,
          products: await summary(db, a, "top_products", p.year),
          currency:
            (
              await db.query("SELECT currency FROM settings WHERE org_id=$1", [
                a.orgId,
              ])
            ).rows[0]?.currency ?? "USD",
          revenue: rows.reduce((sum, r) => sum + Number(r.amount), 0),
          orders: rows.reduce((sum, r) => sum + Number(r.orders), 0),
        };
      }),
    { screen: "dashboard" },
  );
}
