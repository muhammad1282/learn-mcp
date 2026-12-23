**Live MCP URL pending.** Replace this line after checking your own deployment.

Route: FDE Hackathon
Hours: in class ___ · at home ___ · total ___

# Step 05 · Relational data

This is a technical draft for the student to review. Rewrite the explanation in your own words and record your own results before submitting.

The staging sheet repeats customers and includes comma-separated purchases. The normalized version keeps each product line and its historical selling price. Explain why the number of rows and totals change. Review the four numbered migration files and compare an individual order to its original row.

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

Every key includes the company. Confirm the same migration sequence against a new Neon branch later.

## Student evidence

- [ ] Review the [complete step checklist](README.md#submission-checklist), repeat the tests and write down what actually happened.
- [ ] Screenshots are committed in this step's folder as `claude.png` and `chatgpt.png` (add more files if you need them, and crop out anything private), showing the model explaining your schema and answering a business question in **Claude** and **ChatGPT**
- [ ] The migrations run cleanly on a fresh Neon branch
- [x] NOTES.md has the 1NF, 2NF and 3NF walkthrough and the ER diagram

## Reflection

- What I learned:
- What was hard, and how I got past it:
- What I will learn next on my own:
