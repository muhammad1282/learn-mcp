import { exports } from "cloudflare:workers";
export async function rpc(
  method: string,
  params: Record<string, unknown> = {},
  id = 1,
) {
  const response = await exports.default.fetch("http://localhost/mcp", {
    method: "POST",
    headers: {
      host: "localhost",
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
    },
    body: JSON.stringify({ jsonrpc: "2.0", id, method, params }),
  });
  const text = await response.text();
  const data = text.startsWith("{")
    ? text
    : text
        .split("\n")
        .filter((l) => l.startsWith("data:"))
        .at(-1)
        ?.slice(5);
  if (!data)
    throw Error(
      "Missing JSON-RPC result: " + response.status + " " + text.slice(0, 250),
    );
  const message = JSON.parse(data);
  if (message.error) throw new Error(JSON.stringify(message.error));
  return message.result;
}
