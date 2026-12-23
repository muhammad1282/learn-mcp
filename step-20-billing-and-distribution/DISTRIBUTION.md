# Stockroom distribution draft

Private training prototype. No sale, live payment, directory application or approval is claimed.

| Proposed test tier | Units per UTC month | Intended use |
| --- | ---: | --- |
| Starter | 100 | A small pilot |
| Team | 2,500 | A sales team |
| Scale | 15,000 | Several desks |

Ordinary calls reserve one unit. Starting a report reserves 20. Usage checks and upgrade links are exempt. Units are reserved before execution, so a failed operation may still consume quota. Billing state belongs to the company, never the individual. An admin starts checkout. Only a verified test event matched to a stored checkout enables access. A redirect cannot change the plan.

## Reviewer checklist

- [x] Self-contained UI, placeholder company data, role-aware tools, test-only Stripe code, signed webhook tests, consent and error paths.
- [ ] Configure three test prices, webhook and callbacks. Demonstrate upgrade, duplicate events, exhaustion, cancellation and reactivation in an isolated deployment.
- [ ] For a listed ChatGPT build set LISTED=true. Check tools/list, the widget, error text and routes for billing or upgrade prompts. Use an independent host and credentials. Keep usage enforcement. Verify the current rules with each directory.
- [ ] Create temporary reviewer accounts for a Cedar admin and River member. Send credentials privately through approved reviewer fields, never the repo. Revoke after review.
- [ ] Supply real support and privacy contacts, domain verification, icons, plain-language listing copy, instructions and working public policy URLs.
- [ ] Capture a sign-in and consent example, a sales overview, an order form with confirmation and a refused cross-company lookup. Crop private details. Keep billing proof separate from directory screenshots.
- [ ] Test real Claude web, Desktop and ChatGPT clients, including narrow displays, keyboard use, deletion and access revocation. Re-check current submission criteria and get policy review.

## Draft listing

Stockroom helps a sales team review company orders and trends, prepare an order and request a report. Ask “Show monthly revenue in 2026” or “Open a new order form”. Use fictional records for review.

## Draft privacy notice

The service processes login identifiers, company membership, sales records, usage, job status and operational metadata for access, requested actions and reliability. A hosted deployment may use Cloudflare, Neon, a configured identity provider and Stripe test mode. Connected AI clients receive the requested tool results. Never enter live payment details or sensitive information in the demo. Local lab records reset when the process stops. Specify hosted retention, subprocessors, deletion procedures and a working contact before launch.

## Draft terms

For evaluation using authorized sample data only. Verify totals before relying on them. Review changes carefully and respect organization boundaries. The prototype offers no availability guarantee. Test plans have no real monetary value. Publish finalized terms and a support channel before public use.
