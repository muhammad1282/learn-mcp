# Who can see a sale?

Cedar and River share tables. Summit uses a different database. Each request uses a verified company, membership and role. The company picker sets a session choice, then a separate OAuth consent binds each connection to one organization. Switching accounts in the web console does not edit an existing access token. Reconnect the client for a different organization.

| Approach | Benefit | Tradeoff |
| --- | --- | --- |
| Shared tables with row policies | One migration path for small teams | Every table, index and foreign key must respect the company |
| Schema per tenant | Easier exports | More migration work and risk when changing search paths |
| Separate database | Independent backups and operational isolation | Separate routing, migration and connection costs |

The D1 directory maps known tiers to named bindings. Postgres is the authority for business data. Keys and foreign keys include org_id. Each transaction switches to stockroom_connector with no bypass privilege, then sets app.tenant_id locally. Each policy has matching read and write conditions. The runtime login must be allowed to SET ROLE but must not own tables or inherit owner privileges. Never connect the Worker as migration owner. Re-check those grants on Neon.

## Local checks

Run `node ../stockroom.mjs test 13` from this directory. The isolation suite checks the policy flags on tables with org_id, reads each permitted table with no app filter, checks a missing context sees zero orders and tries a River insert as Cedar. It expects two independent 365-order counts, no mixed rows and a rejected write. The local Step 07 pass verified ten tables, cross-company order lookup denial and dedicated routing for Summit. Every later migration adds its new tables to the same inspection. Hosted branch credentials, Hyperdrive pooling and external SSO remain separate checks.

Cache entries are company-keyed. A cached preference can be stale across regions, so it never grants authority. Roles are looked up again for background work. After removal, the test harness may still hold a stale synthetic actor. Only the HTTP authorization boundary accepts user traffic.
