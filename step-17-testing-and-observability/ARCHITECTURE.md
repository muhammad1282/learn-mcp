# Boundaries for review

These proposed rules describe the current implementation. Review them before adopting them as your own.

1. The Worker owns environment secrets and opens the Postgres transaction. It passes a client to `forTenant`, which selects the connector role and sets the transaction-local company. Only the Worker adapter imports `pg` in production code. Offline migration and test programs live outside `src`.
2. The identity layer resolves the user, company and role from verified credentials. The tool registry validates domain inputs. No tool accepts a caller-supplied orgId or userId. Only the tenant helpers construct company keys. State acquisition happens in the Worker.
3. React calls the host or the same-origin test console. It cannot import server modules. Tools use the session services, and background handlers resolve membership again before writes. The database is the source of truth for progress.
4. Run `node scripts/check-architecture.mjs` or `sh scripts/check-architecture.sh`. Add `--negative-control` to run a synthetic direct driver import through the same scanner. Expect exit 1. The script also fails on missing required files and unreadable directories. It cannot detect disguised imports, all identity aliases, SQL assembled at runtime, or unsafe privileges on a remote branch. Run the isolation suite too.
