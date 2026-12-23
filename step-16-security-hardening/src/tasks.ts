import { inputRequired, type McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { status, respond } from "./reports.ts";
import { need, type Session } from "./tenant.ts";
export const tasksID = "io.modelcontextprotocol/tasks";
export async function taskFor(s: Session, id: string) {
  const r = await status(s, id);
  const state = String(r.status);
  const task = {
    taskId: id,
    status:
      state === "published"
        ? "completed"
        : state === "input_required" || state === "cancelled"
          ? state
          : state === "failed" || state === "refused"
            ? "failed"
            : "working",
    statusMessage: typeof r.reason === "string" ? r.reason : state,
    pollIntervalMs: 2000,
    progress: r.progress,
  };
  return {
    ...task,
    ...(state === "published"
      ? {
          result: {
            content: [{ type: "text", text: JSON.stringify(r.summary) }],
            structuredContent: r.summary,
          },
        }
      : {}),
    ...(task.status === "failed"
      ? { error: { code: -32001, message: task.statusMessage } }
      : {}),
    ...(state === "input_required"
      ? {
          inputRequests: {
            years: inputRequired.elicit({
              message:
                "Process " +
                (Number(r.end_year) - Number(r.start_year) + 1) +
                " years of sales?",
              requestedSchema: {
                type: "object",
                properties: { confirm: { type: "boolean" } },
                required: ["confirm"],
              },
            }),
          },
        }
      : {}),
  };
}
export function taskMethods(server: McpServer, s: Session) {
  server.server.registerCapabilities({ extensions: { [tasksID]: {} } });
  const taskId = z.uuid(),
    result = z.looseObject({});
  server.server.setRequestHandler(
    "tasks/get",
    { params: z.object({ taskId }), result },
    async (p) => taskFor(s, p.taskId),
  );
  server.server.setRequestHandler(
    "tasks/cancel",
    { params: z.object({ taskId }), result },
    async (p) => {
      need(s.a.scopes.includes("sales:write"), "Write scope required.");
      await respond(s, p.taskId, false);
      return taskFor(s, p.taskId);
    },
  );
  server.server.setRequestHandler(
    "tasks/update",
    {
      params: z.object({
        taskId,
        inputResponses: z.record(z.string(), z.unknown()).optional(),
      }),
      result,
    },
    async (p, ctx) => {
      need(s.a.scopes.includes("sales:write"), "Write scope required.");
      const reply = z
        .object({
          action: z.enum(["accept", "decline", "cancel"]),
          content: z.object({ confirm: z.boolean() }).optional(),
        })
        .parse((p.inputResponses ?? ctx.mcpReq.inputResponses)?.years);
      await respond(
        s,
        p.taskId,
        reply.action === "accept" && !!reply.content?.confirm,
      );
      return taskFor(s, p.taskId);
    },
  );
}
