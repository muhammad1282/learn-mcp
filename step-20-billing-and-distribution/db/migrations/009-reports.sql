CREATE TABLE reports(org_id text,run_id uuid,owner_id text NOT NULL,start_year int NOT NULL,end_year int NOT NULL,status text NOT NULL,progress int NOT NULL DEFAULT 0,summary jsonb,reason text,approver text,PRIMARY KEY(org_id,run_id));
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_rows ON reports USING (org_id = current_setting('app.tenant_id',true)) WITH CHECK (org_id = current_setting('app.tenant_id',true));
REVOKE TRUNCATE ON reports FROM PUBLIC,CURRENT_USER,stockroom12_connector;
GRANT SELECT ON reports TO stockroom12_connector;
GRANT INSERT,UPDATE ON reports TO stockroom12_connector;
