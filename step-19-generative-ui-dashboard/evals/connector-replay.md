## Direct connector replay

The local evaluation scripts checked 30 fixtures each for Steps 17 and 18 and 50 each for Steps 19 and 20. These checks validate the fixture definitions. They do not measure model routing.

I replayed the first 18 [widget cases](widgets.json) against the connected Step 19 tools. Each structured response returned its expected screen. The calls used explicit arguments, so they do not establish first-choice routing or visual rendering in Claude or ChatGPT. Cases 19 and 20 start reports and were excluded from this read-only run. Keep the [manual worksheet](widgets-manual.csv) separate.

| Case | Tool | Arguments | Expected | Returned |
| --- | --- | --- | --- | --- |
| widgets-1 | sales_dashboard | {"year":2026} | dashboard | dashboard |
| widgets-2 | sales_dashboard | {"year":2026} | dashboard | dashboard |
| widgets-3 | sales_dashboard | {} | dashboard | dashboard |
| widgets-4 | sales_dashboard | {} | dashboard | dashboard |
| widgets-5 | sales_dashboard | {"year":2025} | dashboard | dashboard |
| widgets-6 | get_sales_summary | {"group":"month"} | chart | chart |
| widgets-7 | get_sales_summary | {"year":2026,"group":"product"} | chart | chart |
| widgets-8 | get_sales_summary | {"group":"customer","year":2026} | chart | chart |
| widgets-9 | get_sales_summary | {"group":"product"} | chart | chart |
| widgets-10 | get_sales_summary | {"group":"month","year":2025} | chart | chart |
| widgets-11 | list_orders | {"customer":"C2"} | orders | orders |
| widgets-12 | list_orders | {"limit":6} | orders | orders |
| widgets-13 | list_orders | {"product":"P1"} | orders | orders |
| widgets-14 | list_orders | {} | orders | orders |
| widgets-15 | list_orders | {"from":"2026-03-01","to":"2026-03-31"} | orders | orders |
| widgets-16 | open_order_form | {} | form | form |
| widgets-17 | open_order_form | {} | form | form |
| widgets-18 | open_order_form | {} | form | form |
