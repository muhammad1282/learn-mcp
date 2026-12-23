CREATE TABLE tenants(org_id TEXT PRIMARY KEY, tier TEXT NOT NULL CHECK(tier IN ('shared','dedicated')), binding_name TEXT NOT NULL);
INSERT INTO tenants VALUES('cedar','shared','SHARED'),('river','shared','SHARED'),('summit','dedicated','ENTERPRISE');
CREATE TABLE billing_lookup(session_id TEXT PRIMARY KEY,org_id TEXT NOT NULL);
CREATE UNIQUE INDEX member_org_user ON member(organizationId,userId);
