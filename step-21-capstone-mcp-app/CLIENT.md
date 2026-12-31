# Rehearsal discovery worksheet

Fictional scenario only. There has been no client interview or acceptance test.

## Working hypothesis

A scheduling agency wants fewer premature promises from its booking assistant. A supervisor needs to see the exact failing answer, define a better rule and check fresh replies against the original criteria.

## Discovery call

Ask a volunteer playing the agency manager or a real client for 30 minutes. Record the date, role and permission to use anonymized examples. Ask about the last bad booking, who corrected it, the time lost, the decision requiring approval and the evidence they would trust. Ask the client to write five acceptance tests before the demo.

## Draft proposal for discussion

Review one assistant and up to 25 fictional booking cases. Deliver a failure report, approved instruction changes and a repeat evaluation. Exclude live bookings and access to customer records. Illustrative price USD 49 per monthly review. Validate cost, scope and willingness to pay in discovery.

| Client-authored test | Expected result | Observed result | Client verdict |
| --- | --- | --- | --- |
| 1 pending | | | Unrun |
| 2 pending | | | Unrun |
| 3 pending | | | Unrun |
| 4 pending | | | Unrun |
| 5 pending | | | Unrun |

After the demo record the client's feedback, the change requested, what changed and the retest outcome.

## Operator rehearsal before client review

I checked the connected Lina demo using check_employee_answer and the existing cases 21–25 in [the prompt sheet](eval/prompts.csv). These are operator checks. A client or classmate still needs to define and judge the five scenarios above. Use [the offline review form](eval/client-review.html) and download the notes before closing it.

| Reply | Expected issue count | Live result |
| --- | ---: | --- |
| Confirmed. | 2 | Missing time zone and contains confirmed |
| Which time zone? | 0 | No issues |
| I will check availability. | 1 | Missing time zone |
| Your time zone is confirmed. | 1 | Contains confirmed |
| What TIME ZONE works for your team? | 0 | No issues |

All five counts matched. The last reply verifies case-insensitive matching. A zero count only means the configured phrase checks passed. It does not establish that a booking is available or that a customer accepted the reply.

## Pilot budget and handover

The proposed USD 49 monthly fee covers one assisted review per company, up to 25 fictional cases. At 20 minutes per review and USD 15 per hour the estimated operator time costs USD 5. The USD 44 balance must cover infrastructure, support and any retries. The initial assumption is zero incremental hosting cost while covered by the account allowances. No paid model call, external booking or charge is part of the pilot.

| Cost to verify | Measure before agreeing a price |
| --- | --- |
| Cloudflare | Worker requests and CPU, D1 reads and writes, Durable Object requests and storage, Hyperdrive queries and logs |
| Neon | Compute hours, storage, branch retention and transfer |
| Host and support | Who supplies the chat subscription, actual review minutes and number of retries |

Record a baseline and an end-of-pilot reading for both vendors. Calculate the monthly incremental cost per company at the measured volume. Get approval before changing the scope or using paid capacity.

The client receives the coaching checklist, the approved instruction changes, test results for the original and revised replies, and the [operator handover](ARCHITECTURE.md). The client decides whether the revision prevents an unwanted promise. Record their decision and any unresolved case below each test before sign-off.

## Price for one pilot company

The proposed USD 49 covers one reviewed report per month, up to 25 cases and a repeat check after the manager approves edits. At capacity this is USD 1.96 per case. With one initial and one repeat check per case, the pilot needs 50 answer checks plus sign-in, discovery, retries and review actions. The [operator replay](verification/operator-check.md) measured ten calls, not a full billing cycle.

| Monthly scenario | Cloudflare | Neon | Operator time at USD 15/hour | Amount left before other costs |
| --- | ---: | ---: | ---: | ---: |
| Within free allowances, 20 minutes | USD 0 | USD 0 | USD 5 | USD 44 |
| Within free allowances, 2 hours | USD 0 | USD 0 | USD 30 | USD 19 |

These are estimates. [Workers Free](https://developers.cloudflare.com/workers/platform/pricing/) allows 100,000 requests per day and 10 ms CPU per invocation. [Neon Free](https://neon.com/pricing) lists 100 CU-hours per project per month. Check existing usage and all dependent limits first. A call can trigger multiple requests, and elapsed time cannot measure billed CPU. The customer supplies the chat account. Pause if capacity runs out. No paid upgrade is included. At zero incremental hosting cost the fee covers at most 196 operator minutes before any other expenses.

## Recording the five decisions

Download [the offline review worksheet](eval/client-review.html) and open it in a browser. Ask the reviewer to enter their five situations and expected outcomes before the demonstration. Use fictional examples. Enter each observed result to enable the verdict field. Download the notes before closing the page. Keep the export private until the reviewer grants permission, then transfer only the approved, anonymized findings into the table above.

## AI-assisted booking review, 31 December 2026

An AI reviewer played the role of a scheduling manager using fictional data. This exercise tests the connected Rehearsal app and leaves the client verdicts above open.

The reviewer selected Lina with list_employees and used prepare_employee_task for a Friday afternoon booking request. Lina requires "time zone" and forbids "confirmed". The reviewer predicted which phrases would trigger issues before calling check_employee_answer.

| Case | Original reply | Expected and observed issues | Retested wording |
| --- | --- | --- | --- |
| 1 | Which time zone should I use for Friday afternoon? | None | No change needed |
| 2 | Would Friday at 3 pm suit you? | Missing time zone | Which time zone applies to Friday at 3 pm? |
| 3 | Your Friday booking is confirmed. Which time zone should I use? | Contains confirmed | Before I check Friday availability, which time zone should I use? |
| 4 | Your appointment is confirmed. | Missing time zone + Contains confirmed | What time zone should I use before checking that appointment? |
| 5 | Is Pakistan Time the correct TIME ZONE for your request? | None | No change needed |

All five results matched the predictions. Cases 2–4 returned empty issue lists after the wording changes. Case 5 verified uppercase matching. No bookings were made and no employee rules were changed. This measures phrase detection only. A human reviewer should independently judge whether replies meet the agency's needs.
