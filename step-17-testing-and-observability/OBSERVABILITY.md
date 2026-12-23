# Verification and troubleshooting

Run `node ../stockroom.mjs verify 17` from this folder. This runs local checks, exercises OAuth through MCP, tests application code against local Postgres and runs selected binding checks in the Workers runtime. CI repeats the checks using a fresh dependency install. A local pass does not establish a passing GitHub Actions run.

Run `npm run evals` here for a free check of the prompt files against the available tool names, argument keys and expected screen map. No model is used. Complete each blank manual CSV twice, recording the actual tool, arguments, screen, result and changes between rounds. Use an empty chat per prompt and a disposable tenant. If there is no paid API budget, record that in NOTES and run all thirty in Claude and ChatGPT. Do not mark a blank entry as successful.

The optional `--live` path is for authorized paid staging only. It requires ANTHROPIC_API_KEY, ANTHROPIC_MODEL, STAGING_MCP_URL, a short-lived STAGING_READ_TOKEN with read scope only and ALLOW_PAID_EVALS=yes. Review the connector version and pricing before enabling. It sends prompts and staging definitions for tool choice without execution and allows only three specific read tools on the real connector. The hosted path has not been exercised. Never expose production records. Inspect exact argument mismatches manually, especially paraphrases, omitted defaults and ambiguous requests.

Possible confusion to review after the first pass includes company-wide events versus personal alerts, summary chart versus ranked query, and starting a report versus generating a multi-year task. Preserve the first results before changing any tool descriptions.

Use a tool request ID to correlate log duration with a sampled trace. Check high refusal rates, p95 response time, failed imports, pending outbox rows and reports awaiting approval. A growing queue calls for checking consumer and binding errors before retrying a batch. Do not log request bodies, emails, credentials or raw database exceptions.
