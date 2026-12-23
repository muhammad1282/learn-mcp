# Risk and control register

This lab contains only fictional records. Keep it bound to loopback. Anyone on this computer who can open the local demo can select any demo account. Local buttons use temporary passwords. The Worker never imports that code.

| Risk | Control | How to check |
| --- | --- | --- |
| Wrong resource or expired credential | Better Auth MCP middleware and a fixed resource URL, verified signed grant, required sales scopes, request-time membership | Anonymous challenge, PKCE sign-in and removed member tests. Repeat with two different deployed issuers, an expired grant and a revoked token. |
| Crossing a company boundary | Directory lookup, composed keys, SET LOCAL ROLE, parameterized predicates and forced RLS | test/tenancy/isolation.mjs and River order refusal |
| Cross-site action | Same origin and JSON POST for browser writes, local host allowlist, per-request auth | POST without origin is refused |
| Unauthorized writes | Schema allowlists, scopes, role checks, scoped one-use signed confirmation for destructive or costly calls | Change buyer, user or company, advance clock, omit write scope, replay. The test confirmation is automated only in this suite. |
| Untrusted sales or policy text | Return data as quoted structured values, warn the client, render plain text, avoid evaluating content | Store instruction-like playbook text and check another tenant cannot see it. In each client separately verify it does not trigger actions. |
| Duplicate background work | Row identifiers, unique events, state transitions, membership and role rechecks | Replay a batch, remove staff before execution, demote a reviewer, cancel an outstanding task |
| Resource abuse | Bounded input, pagination and per-user counters | Try 21 simultaneous reservations in a fresh minute |
| Token or content leakage | No credentials in fixtures or tool logs. Logs contain opaque IDs, tool, time, outcome and duration. Query redaction is enabled. | Review production log samples and retention before release |

The fallback typed confirmation is a protocol safeguard against accidental changes. An automated client able to return the challenge itself is not proof that a human approved. Require a trusted review interface for real financial or destructive work. Protect the public endpoint separately against request flooding. Use synthetic data for the injection exercise. External provider configuration, OAuth client review, security monitoring, retention and incident procedures require a separate deployment review.
