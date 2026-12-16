import type { Snapshot } from "./store.ts";
import { App } from "@modelcontextprotocol/ext-apps";
export type Data = Snapshot & { model?: { model: string; installed: boolean } };
export const host =
  document.documentElement.dataset.surface === "mcp"
    ? new App({ name: "Rehearsal", version: "0.1.0" }, {})
    : null;
export async function api<T>(
  operation: string,
  options: Record<string, unknown> = {},
): Promise<T> {
  if (host) {
    const answer = (await host.callServerTool({
      name: "rehearsal_ui",
      arguments: { operation, ...options },
    })) as { isError?: boolean; _meta?: { data: T } };
    if (answer.isError || !answer._meta?.data)
      throw Error("Could not access the employee. Refresh and try again.");
    return answer._meta.data;
  }
  const res = await fetch("/api/" + operation, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(options),
  });
  const data = (await res.json()) as { error?: string };
  if (!res.ok) throw Error(data.error || "Could not complete that action.");
  return data as T;
}
