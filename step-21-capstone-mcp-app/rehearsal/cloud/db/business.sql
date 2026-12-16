-- Apply once in a clean database as migration owner. Use a separate runtime login.
CREATE ROLE rehearsal_app NOLOGIN NOBYPASSRLS;
CREATE SCHEMA rehearsal;
CREATE TABLE rehearsal.company (tenant text PRIMARY KEY, name text NOT NULL);
CREATE TABLE rehearsal.employee (
 tenant text REFERENCES rehearsal.company, id uuid NOT NULL, name text NOT NULL, instructions text NOT NULL,
 required text NOT NULL, forbidden text NOT NULL, PRIMARY KEY(tenant,id), UNIQUE(tenant,name));
CREATE TABLE rehearsal.lesson (
 tenant text NOT NULL, employee uuid NOT NULL, id uuid NOT NULL, author text NOT NULL, guidance text NOT NULL,
 created timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(tenant,id),
 FOREIGN KEY(tenant,employee) REFERENCES rehearsal.employee(tenant,id));
INSERT INTO rehearsal.company VALUES ('north','North Studio'),('south','South Studio');
GRANT USAGE ON SCHEMA rehearsal TO rehearsal_app;
GRANT SELECT ON ALL TABLES IN SCHEMA rehearsal TO rehearsal_app;
GRANT INSERT ON rehearsal.employee,rehearsal.lesson TO rehearsal_app;
DO $$
DECLARE t text;
BEGIN
FOREACH t IN ARRAY ARRAY['company','employee','lesson'] LOOP
 EXECUTE format('ALTER TABLE rehearsal.%I ENABLE ROW LEVEL SECURITY',t);
 EXECUTE format('ALTER TABLE rehearsal.%I FORCE ROW LEVEL SECURITY',t);
 EXECUTE format('CREATE POLICY company_scope ON rehearsal.%I USING (tenant=current_setting(''app.tenant'',true)) WITH CHECK (tenant=current_setting(''app.tenant'',true))',t);
END LOOP;
END $$;
