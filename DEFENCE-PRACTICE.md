# Defence practice

Use the [submission rules](SUBMITTING.md) and open the source at the tag you will defend. Hide passwords and account settings before recording. Use fictional records.

For each recording, show the running step in Claude or ChatGPT in under a minute. Trace one tool from input through authentication, company selection and storage to its response. Show the isolation test and explain one actual change you made to an AI suggestion in your own words.

| Step and source | Live demonstration | Question to practise |
|---|---|---|
| [04 · Authentication](step-04-auth/src/auth.ts) | Save and retrieve a fictional note. | How does the session determine the company in the note key? |
| [08 · Search](step-08-semantic-search-pgvector/src/search.ts) | Search with a paraphrase. | Where does the query exclude another company's close match? |
| [10 · Skills](step-10-skills-over-mcp/src/skills.ts) | Follow a skill through to a tool result. | Which checks still run when a skill suggests a tool? |
| [15 · Events](step-15-events/src/events.ts) | Inspect a demo event and its alert status. | How can you tell which company receives the event? |
| [18 · Deployment](step-18-deploy-and-test/scripts/staging-rollback.mjs) | Request January 2026 sales and compare with the [checks](step-18-deploy-and-test/MANUAL-TEST.md). | Why can a single page give the wrong total? How did you verify rollback? |
| [21 · Rehearsal](step-21-capstone-mcp-app/rehearsal/server.mjs) | Show a fictional employee and lesson in the app. | What prevents a second company from reading that employee? |

For Step 21, download and open the [review form](step-21-capstone-mcp-app/eval/client-review.html) locally. Have the client or classmate perform the five checks and record their actual observations separately from developer tests.
