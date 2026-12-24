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

## Pilot budget and handover

The proposed USD 49 monthly fee covers one assisted review per company, up to 25 fictional cases. At 20 minutes per review and USD 15 per hour the estimated operator time costs USD 5. The USD 44 balance must cover infrastructure, support and any retries. The initial assumption is zero incremental hosting cost while covered by the account allowances. No paid model call, external booking or charge is part of the pilot.

| Cost to verify | Measure before agreeing a price |
| --- | --- |
| Cloudflare | Worker requests and CPU, D1 reads and writes, Durable Object requests and storage, Hyperdrive queries and logs |
| Neon | Compute hours, storage, branch retention and transfer |
| Host and support | Who supplies the chat subscription, actual review minutes and number of retries |

Record a baseline and an end-of-pilot reading for both vendors. Calculate the monthly incremental cost per company at the measured volume. Get approval before changing the scope or using paid capacity.

The client receives the coaching checklist, the approved instruction changes, test results for the original and revised replies, and the [operator handover](ARCHITECTURE.md). The client decides whether the revision prevents an unwanted promise. Record their decision and any unresolved case below each test before sign-off.

## Recording the five decisions

Download [the offline review worksheet](eval/client-review.html) and open it in a browser. Ask the reviewer to enter their five situations and expected outcomes before the demonstration. Use fictional examples. Enter each observed result to enable the verdict field. Download the notes before closing the page. Keep the export private until the reviewer grants permission, then transfer only the approved, anonymized findings into the table above.
