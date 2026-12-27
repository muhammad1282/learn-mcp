https://learn-mcp-step-05.umar050710.workers.dev/mcp

Route: FDE Hackathon
Hours: in class ___ · at home ___ · total ___

# Step 05 · Relational data

This is a technical draft for the student to review. Rewrite the explanation in your own words and record your own results before submitting.

The staging sheet repeats customers and includes comma-separated purchases. The normalized version keeps each product line and its historical selling price. Explain why the number of rows and totals change. Review the four numbered migration files and compare an individual order to its original row.

## Claude verification

[Claude Desktop](claude.png) explained the schema and identified August as the highest revenue month in the fictional 2026 dataset. A separate monthly revenue query confirmed 2,196 across 31 orders and 141 units, ahead of March at 2,193. The dataset does not specify a currency.

## Run locally

From the fork root, run `node stockroom.mjs start 5` and open [the local console](http://127.0.0.1:4505/). The MCP path is `/mcp`. Stop with Ctrl+C. Run `node stockroom.mjs test 5` to exercise the local suite. All records reset at restart. Use Alex and choose Cedar first.

Use describe_schema and answer_business_question with monthly_revenue for 2026. Then run compare_designs.

## Normalization exercise

1. First normal form splits comma-separated products into individual lines. Each field holds one value.
2. Second normal form moves the sale date and customer to the order header. With an order and product pair as the line key, quantity and the price charged belong on the line.
3. Third normal form stores customer details once and product categories separately. Changing a customer address no longer requires editing every order. The price paid remains on the item, even when the catalog changes.

```mermaid
erDiagram
  customers ||--o{ orders : places
  orders ||--|{ order_items : contains
  products ||--o{ order_items : identifies
  categories ||--o{ products : groups
```

Each business key includes the company. The first order, SO-1000, has P1 and P2 on one spreadsheet row with quantity 1 and a single price of 8. After splitting, the notebook keeps its price of 8 and the pen set takes its own price of 12. The customer C1 has Karachi on the earliest row and Lahore on later rows. The migration keeps the latest city per company and customer. It preserves sale prices on order lines.

## Independent check of the sample data

The [hosted ChatGPT test](chatgpt.png) used `describe_schema` and `answer_business_question`. The order and product tables join through `order_items` with the company key `org_id`. The monthly amounts totaled 24,727 for 2026. August had the highest revenue at 2,196. Both figures match the Cedar sample. This test covers the deployed connector. Rebuilding a fresh database is a separate check.

The source generator uses 365 dates. Days 0, 60, 120, 180, 240, 300 and 360 each contain two products. The seven extra lines have quantities 1, 5, 1, 5, 1, 5 and 1. That adds 19 pen sets at 12 each. The raw total of 24,499 increases by 228 to 24,727, while the number of orders stays at 365. The local test checks the 372 lines, the change from five to four cities, all twelve monthly amounts and the empty 2025 result. Repeat on the fresh Neon branch before claiming hosted results.

| Ask in each client with the untouched Cedar data | Expected observation |
| --- | --- |
| How do customers, orders and order items fit together? | Composite keys include the company. An order can have several items. |
| Which month in 2026 earned the most revenue? | August, 2,196 |
| Which product earned the most in 2026? | Desk lamp, 13,575 |
| What was the total revenue in 2026? | 24,727 from 365 orders |
| Why did Atlas Market have two cities on the old sheet? | Repeated customer details allowed conflicting values. The latest row supplies Lahore. |

## Hosted Worker verification

Cloudflare version `56a0c58f-1048-4e3b-b243-f9b8d7779c8c` passed a direct MCP test using fictional accounts. The anonymous endpoint returned 401 and published its OAuth metadata. Cedar’s administrator could list two members. The member could not list them, and the River user received 403 when selecting Cedar.

The hosted `compare_designs` call returned 372 normalized lines, four cities and 24,727 in revenue. The monthly revenue query returned 12 rows for 2026. These checks used an OAuth test client. The two chat screenshots remain outstanding.

## Hosted database verification

All four [migrations](db/migrations) ran in order on the new Neon project's empty default branch. Before committing, the setup switched to the restricted `stockroom_connector` role and counted rows in `orders` twice.

| Transaction-local tenant | Orders visible |
| --- | ---: |
| `cedar` | 365 |
| `other` | 0 |

The second query had no tenant filter. Row security hid Cedar's orders when the tenant changed. Only Cedar had sample orders, so this test covers one direction. The setup rolled back the temporary role test to a savepoint before committing the schema and fictional records. To repeat the counts with an account allowed to assume the connector role, run [the read-only check](db/check-order-visibility.sql).

## Student evidence

- [ ] Review the [complete step checklist](README.md#submission-checklist), repeat the tests and write down what actually happened.
- [ ] Screenshots are committed in this step's folder as `claude.png` and `chatgpt.png` (add more files if you need them, and crop out anything private), showing the model explaining your schema and answering a business question in **Claude** and **ChatGPT**
- [x] The migrations run cleanly on a fresh Neon branch
- [x] NOTES.md has the 1NF, 2NF and 3NF walkthrough and the ER diagram

## Reflection

- What I learned:
- What was hard, and how I got past it:
- What I will learn next on my own:
