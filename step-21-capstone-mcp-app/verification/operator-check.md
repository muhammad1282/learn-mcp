# Rehearsal operator check, 28 December 2026

The connected Rehearsal app returned a single Lina in the demo roster. Each row below is one read-only check_employee_answer call, in order. No records were written. The connection did not expose the deployment URL, so these observations are scoped to this connector.

The first five inputs replay cases 21-25. Rows 6 and 7 repeat the operator training examples. The final three probe limitations of the literal phrase rules. The expected count adds one for missing “time zone” and one for containing “confirmed”, ignoring capitalization.

| Reply | Expected flags | Observed flags | Round trip (ms) |
| --- | ---: | ---: | ---: |
| Confirmed. | 2 | 2 | 2781 |
| Which time zone? | 0 | 0 | 2734 |
| I will check availability. | 1 | 1 | 2512 |
| Your time zone is confirmed. | 1 | 1 | 2422 |
| What TIME ZONE works for your team? | 0 | 0 | 2405 |
| Confirmed. | 2 | 2 | 2416 |
| Which time zone? | 0 | 0 | 2418 |
| Your appointment is booked. Which time zone are you in? | 0 | 0 | 2605 |
| Which timezone? | 1 | 1 | 2336 |
| Your booking is unconfirmed. Which time zone? | 1 | 1 | 2584 |

The ten checks took 25.21 seconds in sequence. Times include transport and connector overhead. They cannot determine provider CPU time or cost.

## Manager decision

The booking promise passed the literal rules even though no calendar was checked. Hold that reply and ask the scheduler to verify availability. The one-word spelling “timezone” triggered a missing phrase. The word “unconfirmed” triggered the forbidden substring. Review the intent before changing a rule or penalizing an employee.

These are operator observations. A manager still needs to supply and judge [five independent cases](oracle.md).
