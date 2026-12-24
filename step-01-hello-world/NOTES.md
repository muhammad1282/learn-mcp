https://learn-mcp-step-01.umar050710.workers.dev/mcp

Route: FDE Hackathon
Hours: in class ___ · at home ___ · total ___

# Step 01 • Stockroom greeting and time

The Worker exposes two tools over Streamable HTTP at `/mcp`. The handler is reused. Its factory creates a new MCP server for each request, so a second call cannot reuse an earlier caller's transport or request state.

- `greet` trims the supplied name, rejects blank names, and returns a greeting as text and structured data.
- `get_time` formats the same instant in UTC and the requested IANA time zone. An unknown zone returns a recoverable error suggesting Asia/Karachi.

## Run and verify

Use Node 24.22.1 or later in the 24 series. Run `npm ci`, `npm run typecheck`, `npm test`, `npm run build` and `npm run dev` in this folder. Open the MCP Inspector against the local URL printed by the CLI followed by `/mcp`. Select Streamable HTTP, list tools, then call both. For Lahore use `Asia/Karachi`.

The four local Workers tests cover discovery, invalid inputs, twenty concurrent names, and default, valid and invalid time zones. A first test run omitted the HTTP Host header. The fix was to supply a realistic host in the test helper, keeping request validation enabled.

## Live check on 23 December 2026

The public Worker returned both names from `tools/list`. The greeting for Muhammad was “Hello, Muhammad! Welcome to Stockroom.” The Lahore call returned 17:49:02 GMT+5 at 12:49:02 UTC. These were direct MCP calls. The client captures below show separate calls.

## Verified calls

MCP Inspector discovered both tools. The greeting for Alex was "Hello, Alex! Welcome to Stockroom." The time call for Asia/Karachi returned 18:33:50 GMT+5 at 13:33:50 UTC.

[Claude](claude.png) shows both tool panels expanded in the original conversation. The `greet` request supplied Muhammad and returned “Hello, Muhammad! Welcome to Stockroom.” The `get_time` request supplied Asia/Karachi and returned 23:15:20 GMT+5 on 23 December 2026.

The [hosted check](../scripts/check-hosted.mjs) also verified that the greeting trims whitespace, the returned UTC instant is current and an invalid time zone returns a tool error.

[ChatGPT](chatgpt.png) greeted Muhammad and reported 11:15:17 PM for the same date and time zone. The live clock had advanced to 11:16 PM when the screenshot was taken.

## Pending evidence

- Record actual hours and reflections.
- Review the code and explain it yourself before committing. After all evidence is present, tag this step's commit `step-01-done` and push the tag.

## Reflection

- What I learned:
- What was hard, and how I got past it:
- What I will learn next on my own:
