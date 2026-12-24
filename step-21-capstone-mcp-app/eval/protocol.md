# Local Rehearsal evaluation

25 of 25 tool checks passed. IDs follow [the local cases](../test/cases.json). The test explicitly calls each tool using a disposable database. It checks the screen name, matching text fragment or phrase issue count. No private employee records are exported.

This does not measure how a host selects tools. Record those observations separately in [the host worksheet](prompts.csv).

| ID | Tool | Expected | Observed | Result |
|---|---|---|---|---|
| 1 | open_employee_import | import | import | Pass |
| 2 | open_employee_import | import | import | Pass |
| 3 | open_employee_import | import | import | Pass |
| 4 | open_employee_import | import | import | Pass |
| 5 | open_employee_import | import | import | Pass |
| 6 | open_employee_builder | build | build | Pass |
| 7 | open_employee_builder | build | build | Pass |
| 8 | open_employee_builder | build | build | Pass |
| 9 | open_employee_builder | build | build | Pass |
| 10 | open_rehearsal | team | team | Pass |
| 11 | open_rehearsal | team | team | Pass |
| 12 | open_rehearsal | team | team | Pass |
| 13 | open_rehearsal | team | team | Pass |
| 14 | open_rehearsal | team | team | Pass |
| 15 | list_employees | Lina | Lina | Pass |
| 16 | list_employees | Lina | Lina | Pass |
| 17 | prepare_employee_task | Ask for a time zone. | Ask for a time zone. | Pass |
| 18 | prepare_employee_task | Ask for a time zone. | Ask for a time zone. | Pass |
| 19 | prepare_employee_task | Ask for a time zone. | Ask for a time zone. | Pass |
| 20 | prepare_employee_task | Ask for a time zone. | Ask for a time zone. | Pass |
| 21 | check_employee_answer | 2 | 2 | Pass |
| 22 | check_employee_answer | 0 | 0 | Pass |
| 23 | check_employee_answer | 1 | 1 | Pass |
| 24 | check_employee_answer | 1 | 1 | Pass |
| 25 | check_employee_answer | 0 | 0 | Pass |
