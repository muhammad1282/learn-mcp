# Rehearsal architecture and handover

A booking supervisor reviews an assistant's proposed reply before anyone promises a slot. The hosted system stores the approved instructions and lessons. It cannot book an appointment, send email or retrain a model.

## Request path

1. A client calls the Worker at `/mcp`. [worker.ts](src/worker.ts) adds a random request ID and logs the operation, status and elapsed time. [access.ts](src/access.ts) matches the origin, routes only supported authentication endpoints and checks the OAuth resource and scope.
2. The subject must match exactly one D1 membership. An admin becomes a manager and a member becomes staff. Missing, ambiguous or revoked memberships fail closed. A per-company, per-user [Durable Object](src/quota.ts) limits authenticated requests to 60 per one-minute window.
3. [tools.ts](src/tools.ts) supplies the file review, builder and team views through one MCP Apps resource. [widget.tsx](widget.tsx) renders the selected view. Uploaded files stay in the browser unless the user explicitly shares an excerpt. Treat all pasted and stored text as untrusted.
4. For a data call, Hyperdrive supplies the PostgreSQL connection. [business.ts](src/business.ts) validates the operation, checks manager privileges before a write, begins a transaction, switches to the restricted role and sets the company inside that transaction. Every path commits or rolls back. The caller closes its connection.
5. The server compares lowercased literal phrases. A reply with no phrase violations can still be inaccurate. A manager must review the proposed lesson and ask for a fresh draft.

## Data ownership

D1 holds identity, membership and OAuth state. PostgreSQL holds one company per tenant key, employee instructions keyed by company and employee ID, and append-only lessons with their author. A composite employee foreign key prevents lessons from crossing companies. The three tables force row-level security. Employee names are unique inside a company. Lesson text is stored once per lesson. The runtime account must have no owner or bypass privileges. Keep production and staging databases separate.

## Operating the service

- Follow [deployment and rollback](DEPLOY.md). Use the Worker at this folder's root. The [local prototype](rehearsal/README.md) is a separate loopback application and must stay private.
- For an access failure, check the resource URL, required scope and membership count. For a quota refusal wait one minute. For a service failure collect the request ID and timestamp, then check the D1 schema and Hyperdrive connection. Do not log secrets, uploaded files, chat history or employee instructions.
- Before transfer, confirm the client controls the accounts, rotate setup credentials, agree on retention and recovery, verify an isolated restore and review monthly usage. Disable a departing operator's membership and revoke sessions. Recheck the affected tools.
- Run `npm run architecture` to check import boundaries and two negative controls. The scanner cannot prove hosted permissions. See [verification](VERIFICATION.md) and [security](SECURITY.md).
