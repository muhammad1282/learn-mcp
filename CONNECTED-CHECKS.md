# Stockroom live verification, 28 December 2026

## OAuth discovery

All 17 production Workers from Step 04 through Step 20 denied anonymous MCP access with HTTP 401 and advertised the expected resource metadata. The resource and issuer matched each deployment, the authorization, token and key endpoints used its origin, and discovery advertised S256. This checks metadata only. It does not exchange tokens.

[Step 18 staging](step-18-deploy-and-test/RELEASE.md#live-free-staging) now returns 200 on /health and 401 on anonymous /mcp. Two-way isolation and full Worker rollback passed. Deployment used the CLI. GitHub Actions remains unverified.

Run from the fork root. The last command should fail until staging exists.

```sh
node --test --test-isolation=none scripts/check-discovery.test.mjs
node scripts/check-discovery.mjs 04 05 06 07 08 09 10 11 12 13 14 15 16 17 18 19 20
node scripts/check-discovery.mjs 18-staging
```

## Direct authenticated reads

84 calls returned structured results without tool errors. Each call used the fixture tool and arguments directly through the connected Stockroom apps. Screen names are response fields. These calls cannot measure model tool selection, visual rendering or correctness of every value. The manual client worksheets remain separate.

Order changes, draft changes, report jobs and subscriptions were excluded. Repeated arguments correspond to different prompts. Counts describe returned arrays, including empty arrays, and may reflect pagination.

### Step 17 [choices](step-17-testing-and-observability/evals/choices.json)

Ran 22 of 30 fixtures. All 8 checked screen names matched.

| Case | Tool | Arguments | Screen | Array sizes or returned fields |
| --- | --- | --- | --- | --- |
| choices-1 | `list_orders` | `{"limit": 5}` | orders | rows 5 |
| choices-2 | `list_orders` | `{"from": "2026-01-01", "to": "2026-01-31"}` | orders | rows 8 |
| choices-3 | `list_orders` | `{"customer": "C1"}` | orders | rows 8 |
| choices-4 | `list_orders` | `{"product": "P3"}` | orders | rows 8 |
| choices-5 | `list_catalog` | `{}` | - | products 3, customers 4 |
| choices-6 | `get_sales_summary` | `{"group": "month", "year": 2026}` | chart | rows 12 |
| choices-7 | `get_sales_summary` | `{"group": "product"}` | chart | rows 3 |
| choices-8 | `get_sales_summary` | `{"group": "customer"}` | chart | rows 4 |
| choices-9 | `open_order_form` | `{}` | form | products 3, customers 4 |
| choices-11 | `describe_schema` | `{}` | - | tables 5 |
| choices-12 | `compare_designs` | `{}` | - | spreadsheet, normalized, explanation |
| choices-13 | `answer_business_question` | `{"question": "sales_by_city", "year": 2026}` | - | rows 4 |
| choices-14 | `answer_business_question` | `{"question": "quarterly_sales"}` | - | rows 4 |
| choices-15 | `list_my_companies` | `{}` | - | companies 1 |
| choices-16 | `get_company_settings` | `{}` | - | currency, fiscal_start, threshold, playbook |
| choices-17 | `list_company_members` | `{}` | - | members 2 |
| choices-18 | `search_sales_policy` | `{"query": "refund policy"}` | - | passages 1 |
| choices-19 | `search_sales_policy` | `{"query": "discount"}` | - | passages 1 |
| choices-20 | `find_products` | `{"query": "reading in the dark"}` | - | rows 1 |
| choices-22 | `view_draft` | `{}` | - | draft |
| choices-27 | `list_recent_events` | `{}` | - | rows 1 |
| choices-28 | `my_alerts` | `{}` | - | rows 0 |

### Step 18 [choices](step-18-deploy-and-test/evals/choices.json)

Ran 22 of 30 fixtures. All 8 checked screen names matched.

| Case | Tool | Arguments | Screen | Array sizes or returned fields |
| --- | --- | --- | --- | --- |
| choices-1 | `list_orders` | `{"limit": 5}` | orders | rows 5 |
| choices-2 | `list_orders` | `{"from": "2026-01-01", "to": "2026-01-31"}` | orders | rows 8 |
| choices-3 | `list_orders` | `{"customer": "C1"}` | orders | rows 8 |
| choices-4 | `list_orders` | `{"product": "P3"}` | orders | rows 8 |
| choices-5 | `list_catalog` | `{}` | - | products 3, customers 4 |
| choices-6 | `get_sales_summary` | `{"group": "month", "year": 2026}` | chart | rows 12 |
| choices-7 | `get_sales_summary` | `{"group": "product"}` | chart | rows 3 |
| choices-8 | `get_sales_summary` | `{"group": "customer"}` | chart | rows 4 |
| choices-9 | `open_order_form` | `{}` | form | products 3, customers 4 |
| choices-11 | `describe_schema` | `{}` | - | tables 5 |
| choices-12 | `compare_designs` | `{}` | - | spreadsheet, normalized, explanation |
| choices-13 | `answer_business_question` | `{"question": "sales_by_city", "year": 2026}` | - | rows 4 |
| choices-14 | `answer_business_question` | `{"question": "quarterly_sales"}` | - | rows 4 |
| choices-15 | `list_my_companies` | `{}` | - | companies 1 |
| choices-16 | `get_company_settings` | `{}` | - | currency, fiscal_start, threshold, playbook |
| choices-17 | `list_company_members` | `{}` | - | members 2 |
| choices-18 | `search_sales_policy` | `{"query": "refund policy"}` | - | passages 1 |
| choices-19 | `search_sales_policy` | `{"query": "discount"}` | - | passages 1 |
| choices-20 | `find_products` | `{"query": "reading in the dark"}` | - | rows 1 |
| choices-22 | `view_draft` | `{}` | - | draft |
| choices-27 | `list_recent_events` | `{}` | - | rows 1 |
| choices-28 | `my_alerts` | `{}` | - | rows 0 |

### Step 19 [choices](step-19-generative-ui-dashboard/evals/choices.json)

Ran 22 of 30 fixtures. All 8 checked screen names matched.

| Case | Tool | Arguments | Screen | Array sizes or returned fields |
| --- | --- | --- | --- | --- |
| choices-1 | `list_orders` | `{"limit": 5}` | orders | rows 5 |
| choices-2 | `list_orders` | `{"from": "2026-01-01", "to": "2026-01-31"}` | orders | rows 8 |
| choices-3 | `list_orders` | `{"customer": "C1"}` | orders | rows 8 |
| choices-4 | `list_orders` | `{"product": "P3"}` | orders | rows 8 |
| choices-5 | `list_catalog` | `{}` | - | products 3, customers 4 |
| choices-6 | `get_sales_summary` | `{"group": "month", "year": 2026}` | chart | rows 12 |
| choices-7 | `get_sales_summary` | `{"group": "product"}` | chart | rows 3 |
| choices-8 | `get_sales_summary` | `{"group": "customer"}` | chart | rows 4 |
| choices-9 | `open_order_form` | `{}` | form | products 3, customers 4 |
| choices-11 | `describe_schema` | `{}` | - | tables 5 |
| choices-12 | `compare_designs` | `{}` | - | spreadsheet, normalized, explanation |
| choices-13 | `answer_business_question` | `{"question": "sales_by_city", "year": 2026}` | - | rows 4 |
| choices-14 | `answer_business_question` | `{"question": "quarterly_sales"}` | - | rows 4 |
| choices-15 | `list_my_companies` | `{}` | - | companies 1 |
| choices-16 | `get_company_settings` | `{}` | - | currency, fiscal_start, threshold, playbook |
| choices-17 | `list_company_members` | `{}` | - | members 2 |
| choices-18 | `search_sales_policy` | `{"query": "refund policy"}` | - | passages 1 |
| choices-19 | `search_sales_policy` | `{"query": "discount"}` | - | passages 1 |
| choices-20 | `find_products` | `{"query": "reading in the dark"}` | - | rows 1 |
| choices-22 | `view_draft` | `{}` | - | draft |
| choices-27 | `list_recent_events` | `{}` | - | rows 1 |
| choices-28 | `my_alerts` | `{}` | - | rows 0 |

### Step 19 [widgets](step-19-generative-ui-dashboard/evals/widgets.json)

Ran 18 of 20 fixtures. All 18 checked screen names matched.

| Case | Tool | Arguments | Screen | Array sizes or returned fields |
| --- | --- | --- | --- | --- |
| widgets-1 | `sales_dashboard` | `{"year": 2026}` | dashboard | rows 12, products 3 |
| widgets-2 | `sales_dashboard` | `{"year": 2026}` | dashboard | rows 12, products 3 |
| widgets-3 | `sales_dashboard` | `{}` | dashboard | rows 12, products 3 |
| widgets-4 | `sales_dashboard` | `{}` | dashboard | rows 12, products 3 |
| widgets-5 | `sales_dashboard` | `{"year": 2025}` | dashboard | rows 0, products 0 |
| widgets-6 | `get_sales_summary` | `{"group": "month"}` | chart | rows 12 |
| widgets-7 | `get_sales_summary` | `{"year": 2026, "group": "product"}` | chart | rows 3 |
| widgets-8 | `get_sales_summary` | `{"group": "customer", "year": 2026}` | chart | rows 4 |
| widgets-9 | `get_sales_summary` | `{"group": "product"}` | chart | rows 3 |
| widgets-10 | `get_sales_summary` | `{"group": "month", "year": 2025}` | chart | rows 0 |
| widgets-11 | `list_orders` | `{"customer": "C2"}` | orders | rows 8 |
| widgets-12 | `list_orders` | `{"limit": 6}` | orders | rows 6 |
| widgets-13 | `list_orders` | `{"product": "P1"}` | orders | rows 8 |
| widgets-14 | `list_orders` | `{}` | orders | rows 8 |
| widgets-15 | `list_orders` | `{"from": "2026-03-01", "to": "2026-03-31"}` | orders | rows 8 |
| widgets-16 | `open_order_form` | `{}` | form | products 3, customers 4 |
| widgets-17 | `open_order_form` | `{}` | form | products 3, customers 4 |
| widgets-18 | `open_order_form` | `{}` | form | products 3, customers 4 |
