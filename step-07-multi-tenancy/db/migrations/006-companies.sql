CREATE TABLE settings(org_id text PRIMARY KEY,currency text NOT NULL DEFAULT 'USD',fiscal_start int NOT NULL DEFAULT 1 CHECK(fiscal_start BETWEEN 1 AND 12),threshold numeric NOT NULL DEFAULT 5000 CHECK(threshold>0),playbook jsonb NOT NULL DEFAULT '{}');
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_rows ON settings USING (org_id = current_setting('app.tenant_id',true)) WITH CHECK (org_id = current_setting('app.tenant_id',true));
REVOKE TRUNCATE ON settings FROM PUBLIC,CURRENT_USER,stockroom07_connector;
GRANT SELECT ON settings TO stockroom07_connector;
GRANT INSERT, UPDATE ON settings TO stockroom07_connector;
INSERT INTO settings(org_id) VALUES ('cedar');
