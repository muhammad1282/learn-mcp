import { z } from "zod";
import {
  need,
  type Actor,
  type Db,
  type Session,
  type Line,
} from "./tenant.ts";
import type { Register } from "./register.ts";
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
    "Run one of ten named sales analyses. Grouped sales amounts and units only, up to 36 groups.",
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
}
