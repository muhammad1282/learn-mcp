# Security and test boundaries

| Risk | Control | Evidence |
| --- | --- | --- |
| Cross-company records | Verified subject, one membership, scoped SQL role, row policies and composite foreign keys | cloud/test/tenant.test.mjs checks cross-company reads, writes, connection reuse and untrusted overrides |
| Unauthorized change | Only managers may create and teach. The write tool is app-only. No delete operation | cloud/test/access.test.mjs denies staff creation and checks a second company's access |
| Anonymous access | OAuth resource tied to the current /mcp endpoint, scoped tokens, PKCE | Local challenge, invalid token and consent tests. Verify a valid token issued for staging fails on production |
| Resource exhaustion | Account-specific Durable Object counters | Emulator checks the 61st request and a second account |
| Prompt injection | Supplied text is untrusted. Phrase checks are deterministic. Review excerpts before sharing | Tenant test checks an attempted instruction override. Verify host behavior separately |
| Uploaded code | Review files as data, restrict archive sizes and skip unsupported entries | rehearsal/test/project.test.mjs. Run Python only in a trusted test setup with side effects disabled |

Keep credentials, recorded customer data and .local folders off GitHub. Do not expose the single-owner loopback demo. Before real customer use, test hosted policies, retention, incident response, log redaction and backup recovery. Audit account permissions and revoke compromised credentials immediately.
