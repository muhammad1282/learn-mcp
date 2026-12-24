# Milestone recording guide

Use these questions to practise with your own code. The [defence rules](SUBMITTING.md#10-defend-your-project) require your own voice and explanation. A recording of a prepared script does not count.

Start with the working client in the first minute. Follow one request through the code. Show where the server checks identity and limits access. Explain a change you personally made, refused or corrected and how you checked the result. If the hosted feature is missing, finish it before recording.

| Step | Demonstration | Code to open and question to answer |
| --- | --- | --- |
| [04](step-04-auth/NOTES.md) | Save a fictional private note. Try reading it with another test user. | Follow `get_note` in [notes.ts](step-04-auth/src/notes.ts) and [tenant.ts](step-04-auth/src/tenant.ts). How does the server choose the storage key when the caller supplies a note ID? |
| [08](step-08-semantic-search-pgvector/NOTES.md) | Run one supported sales policy question and one outside the available policies. | Find `search_sales_policy` in [search.ts](step-08-semantic-search-pgvector/src/search.ts). Where does the company filter apply, and when should a response lack a citation? |
| [10](step-10-skills-over-mcp/NOTES.md) | Show the company playbook and test whether another company sees the same settings. | Inspect [skills.ts](step-10-skills-over-mcp/src/skills.ts) and trace `update_company_playbook`. Who can update it? Which text is untrusted? |
| [15](step-15-events/NOTES.md) | Trigger a fictional event and inspect recent events from each company. | Compare `recordEvents`, `deliver` and `list_recent_events` in [events.ts](step-15-events/src/events.ts). What happens on a retry or permission change? |
| [18](step-18-deploy-and-test/NOTES.md) | Start a report and check its status. Show the staging isolation result for the release. | Trace [reports.ts](step-18-deploy-and-test/src/reports.ts) and [the isolation check](step-18-deploy-and-test/scripts/verify-isolation.mjs). What failure prevents promotion? |
| [21](step-21-capstone-mcp-app/NOTES.md) | Check a fictional booking reply against a required phrase and a forbidden phrase. Show who can approve a lesson. | Follow `check_employee_answer` from [tools.ts](step-21-capstone-mcp-app/src/tools.ts) through [access.ts](step-21-capstone-mcp-app/src/access.ts) and [business.ts](step-21-capstone-mcp-app/src/business.ts). What changes when a supervisor approves guidance? |

Keep Steps 04–18 within five minutes each and Step 21 within ten. Record the [three-minute client demo](step-21-capstone-mcp-app/README.md#submission-checklist) separately. For that demo, start with the client's problem, show the before and after results on an agreed case, and explain what still requires human approval.

Hide credentials, notifications and unrelated tabs. Use fictional records. Check that each recording plays while signed out, then put its link in the corresponding notes. Keep the submission form on hold until the evidence and exact tags have been reviewed.
