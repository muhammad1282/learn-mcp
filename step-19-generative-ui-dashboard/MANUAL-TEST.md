# Host acceptance worksheet

Run every row against the same version in a disposable company. Fill in pass, fail or unsupported, then save a reason and a redacted reference. Check the requested result, the host's choice and any display. For writes, test a refusal before the success, and verify the database effect appears only once. Reuse IDs returned in the same account. Sign out or reconnect before switching company.

| Operation | Expected behaviour | Claude web | Desktop | ChatGPT |
| --- | --- | --- | --- | --- |
| describe_schema | Explain the five normalized sales tables, columns and composite keys. | | | |
| answer_business_question | Run one of ten named sales analyses. Grouped sales amounts and units only, up to 36 groups. | | | |
| compare_designs | Explain duplicated cities and missing items in the original spreadsheet versus normalized order lines. | | | |
| list_catalog | Get product and customer codes to use in an order form. | | | |
| list_orders | Show an orders table. Filter by date, customer or product. Pass next as cursor for the following page. | | | |
| get_order | Read a single order and its line prices by exact order number. | | | |
| get_sales_summary | Show a chart with total sales by month, product or customer, with an optional year. | | | |
| create_order | Record a new sale with a customer code and distinct products. Confirm quantities before submitting. Current prices are copied. | | | |
| open_order_form | Open an interactive form so the user can review products and quantities before saving an order. | | [Atlas Market, one Pocket notebook at 8.00, unsaved](claude-form.png) | [Atlas Market, one Pocket notebook at 8.00, unsaved](chatgpt-form.png) |
| sales_dashboard | Open KPI cards, trend and best products together for a chosen year. Use for an overview or a performance review. | | [August 2026 selected with 2,196 revenue, 31 orders and 141 units](claude.png) | [August 2026 selected with 2,196 revenue, 31 orders and 141 units](chatgpt.png) |
| list_my_companies | Show companies you belong to. Reconnect to choose a different company. | | | |
| get_company_settings | Show currency, fiscal year start and sales threshold for this company. | | | |
| update_company_settings | Admin only. Set display currency, fiscal start month and monthly sales alert amount. No currency conversion. | | | |
| invite_member | Admin only. Create a one-day staff invitation. The verified user accepts on the company picker. No email is sent. | | | |
| remove_member | Remove a regular member by membership ID from list_company_members. Admin confirmation required. | | | |
| list_company_members | Admin only. List current staff names, roles and membership IDs. | | | |
| search_sales_policy | Answer questions from the current company handbook. Cite document and line. Abstain when unsupported. | | | |
| find_products | Find catalog items by purpose or product code. Cite the matching product code. | | | |
| add_policy_document | Admin only. Replace a named policy, one short rule per line. Previous passages are removed. | | | |
| update_company_playbook | Admin only. Set target, product terms and sign-off notes as data. This changes the company skill. | | | |
| add_to_draft | Add one product to your private order draft. Expires 24 hours after the last edit. | | | |
| view_draft | See your current draft and version before changing it. | | | |
| clear_draft | Discard the items in your current private draft. | | | |
| submit_draft | Save your private draft once as an order. Review prices first. | | | |
| bulk_import_orders | Admin only. Queue up to 500 simple CSV lines with header customer,product,quantity. One order per row. | | | |
| get_import_status | Read your import progress and up to ten failed row numbers and reasons. | | | |
| start_sales_report | Start a single-year report in the background. Keep its run ID for progress and admin approval. | | | |
| get_report_status | Check progress or read your saved annual report. Reports require approval to publish. | | | |
| approve_report | Admin only. Approve an awaiting sales report for publication. | | | |
| generate_sales_report | Start a report task for one to five years. More than a year requires input. Use the task handle to poll. | | | |
| answer_report | Confirm or decline your own multi-year report request. | | | |
| cancel_report | Terminate your outstanding report task by run ID. | | | |
| list_recent_events | Show recent company orders and threshold alerts. Check the sales dashboard before starting any report. | | | |
| watch_sales | Subscribe or unsubscribe to in-app alerts for this company. No webhooks. | | | |
| my_alerts | Read alerts delivered to your personal subscriptions. | | | |
| OAuth | A fresh sign-in and explicit consent choose the right company. Revoke and retry. | | | |
| Private data | Cedar sale IDs and drafts are absent in River. Staff cannot approve. | | | |
| UI | Sort and filter a table, choose a bar and open its orders, review a form and refresh a report. | | | |
| Extensions | Check skills, task status and alert polling. Document any client fallback. | | | |
| Resilience | A second identical callback, page refresh or declined write creates no duplicate. | | | |
| Layout | Check keyboard navigation, narrow width, long labels, empty results and error feedback. | | | |

The four linked screenshots establish visible states only. The initial tool selection, a completed write and the version match still require separate evidence. Keep cropped proof from the actual clients in this directory. Never capture the sign-in secret or token.
