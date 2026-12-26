-- Run on the Step 05 fixture with permission to assume stockroom_connector.
BEGIN READ ONLY;
SET LOCAL ROLE stockroom_connector;
SET LOCAL app.tenant_id = 'cedar';
SELECT current_setting('app.tenant_id') AS tenant, count(*) AS orders_visible
FROM orders; -- expected 365
SET LOCAL app.tenant_id = 'other';
SELECT current_setting('app.tenant_id') AS tenant, count(*) AS orders_visible
FROM orders; -- expected 0
ROLLBACK;
