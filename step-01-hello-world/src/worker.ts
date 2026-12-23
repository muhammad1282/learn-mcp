import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";

const read = {
  readOnlyHint: true,
  destructiveHint: false,
  openWorldHint: false,
};
function newServer() {
  const server = new McpServer({ name: "hello-stockroom", version: "1.0.0" });
  server.registerTool(
    "greet",
    {
      description: "Welcome a person to Stockroom by their given name.",
      annotations: read,
      inputSchema: z.strictObject({ name: z.string().trim().min(1).max(60) }),
      outputSchema: z.object({ greeting: z.string() }),
    },
    ({ name }) => {
      const greeting = "Hello, " + name + "! Welcome to Stockroom.";
      return {
        content: [{ type: "text", text: greeting }],
        structuredContent: { greeting },
      };
    },
  );

  server.registerTool(
    "get_time",
    {
      description:
        "Read the current date and time in an IANA time zone such as Asia/Karachi. Defaults to UTC.",
      annotations: read,
      inputSchema: z.strictObject({
        timezone: z.string().trim().min(1).max(80).optional(),
      }),
      outputSchema: z.object({
        timezone: z.string(),
        local: z.string(),
        utc: z.string(),
      }),
    },
    ({ timezone = "UTC" }) => {
      try {
        if (/^[+-]/.test(timezone)) throw new RangeError();
        const now = new Date();
        const local = new Intl.DateTimeFormat("en-GB", {
          timeZone: timezone,
          dateStyle: "medium",
          timeStyle: "long",
        }).format(now);
        return {
          content: [{ type: "text", text: local + " (" + timezone + ")" }],
          structuredContent: { timezone, local, utc: now.toISOString() },
        };
      } catch {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: "Use an IANA time zone such as Asia/Karachi or UTC.",
            },
          ],
        };
      }
    },
  );
  return server;
}

const handle = createMcpHandler(newServer);
export default {
  fetch(request, env, ctx) {
    if (new URL(request.url).pathname !== "/mcp")
      return new Response("Stockroom · Step 01 • Connect at /mcp");
    return handle(request, env, ctx);
  },
} satisfies ExportedHandler;
