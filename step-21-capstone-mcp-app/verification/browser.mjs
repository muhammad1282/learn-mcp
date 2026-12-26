// Run from a private harness with a Playwright Browser and an authenticated
// MCP request function for a fictional user. No credentials enter the iframe.
import assert from "node:assert/strict";

export async function checkWorkspace(browser, rpc, role, coach, capture, captureScreen) {
  const page = await browser.newPage({ viewport: { width: 900, height: 800 } });
  const faults = [];
  const seen = [];
  page.setDefaultTimeout(12000);
  page.on("pageerror", (e) => faults.push(e.name));
  page.on("console", (e) => {
    if (e.type() === "error") faults.push("console");
  });
  await page.route("**/*", (route) => {
    faults.push("unexpected network request");
    return route.abort();
  });
  try {
    const call = (name, args = {}) =>
      rpc("tools/call", { name, arguments: args });
    const tools = (await rpc("tools/list", {})).tools;
    const uri = tools.find((t) => t.name === "open_rehearsal")._meta.ui
      .resourceUri;
    assert.equal(uri, "ui://rehearsal/workspace.html");
    const resource = await rpc("resources/read", { uri });
    const html = resource.contents[0].text;
    assert.ok(html.includes('data-surface="mcp"'));
    const result = await call("open_employee_import");
    assert.equal(result.structuredContent.screen, "import");
    await page.exposeFunction("readFixture", async (params) => {
      const payload = params.arguments?.payload;
      assert.equal(params.name, "workspace_action");
      assert.ok(payload && ["list", "check"].includes(payload.action));
      if (payload.action === "check") {
        assert.equal(payload.id, coach.id);
        assert.ok(["Confirmed.", "Which time zone?"].includes(payload.answer));
      }
      seen.push(payload.action);
      const response = await call("workspace_action", { payload });
      assert.ok(!response.isError);
      assert.equal(response._meta.data.role, role);
      return response;
    });
    await page.setContent(
      '<style>body{margin:0}iframe{width:100%;height:100%;border:0}</style><iframe sandbox="allow-scripts allow-forms"></iframe>',
    );
    await page.evaluate(
      ({ html, result }) => {
        const frame = document.querySelector("iframe");
        const send = (msg) =>
          frame.contentWindow.postMessage({ jsonrpc: "2.0", ...msg }, "*");
        window.addEventListener("message", async ({ source, data }) => {
          if (source !== frame.contentWindow || data?.jsonrpc !== "2.0") return;
          const { method, id, params } = data;
          if (method === "ui/initialize") {
            send({
              id,
              result: {
                protocolVersion: params.protocolVersion,
                hostInfo: {
                  name: "Read-only verification host",
                  version: "1.0.0",
                },
                hostCapabilities: { serverTools: {} },
                hostContext: { theme: "light" },
              },
            });
          } else if (method === "ui/notifications/initialized") {
            send({ method: "ui/notifications/tool-result", params: result });
          } else if (method === "tools/call") {
            try {
              send({ id, result: await window.readFixture(params) });
            } catch {
              console.error("fixture failed");
              send({ id, error: { code: -32603, message: "Failed" } });
            }
          } else if (id !== undefined)
            send({ id, error: { code: -32601, message: "Unsupported" } });
        });
        frame.srcdoc = html;
      },
      { html, result },
    );
    const f = page.frameLocator("iframe");
    const button = (name) => f.getByRole("button", { name, exact: true });
    await f.getByText("Test your AI employee", { exact: true }).waitFor();
    await captureScreen?.(page, "import");
    await button("Build").click();
    await f.getByText("Build an employee").waitFor();
    if (role === "manager") await button("Save employee").waitFor();
    else {
      await f.getByText("A manager account is required.").waitFor();
      assert.equal(await button("Save employee").count(), 0);
    }
    await captureScreen?.(page, "builder");
    await button("My team").click();
    if (!coach) {
      await f.getByText("No employees yet.", { exact: false }).waitFor();
      assert.equal(await f.locator("option").count(), 0);
      await captureScreen?.(page, "empty-team");
    } else {
      await f.getByLabel("Employee", { exact: true }).selectOption(coach.id);
      await f.getByText("Ask for a time zone.", { exact: true }).waitFor();
      assert.equal(
        await f.locator('[name="lesson"]').count(),
        role === "manager" ? 1 : 0,
      );
      for (const [answer, message] of [
        ["Confirmed.", "Missing time zone · Contains confirmed"],
        [
          "Which time zone?",
          "Phrase checks passed. Verify accuracy separately.",
        ],
      ]) {
        await f.locator('[name="answer"]').fill(answer);
        await button("Check reply").click();
        await f.getByText(message, { exact: true }).waitFor();
        if (capture && answer === "Confirmed.") await capture(page);
      }
    }
    assert.deepEqual(
      seen,
      coach ? ["list", "list", "check", "check"] : ["list", "list"],
    );
    assert.deepEqual(faults, []);
    return { role, calls: seen, browserErrors: faults.length };
  } catch (error) {
    console.error({ seen, faults });
    throw error;
  } finally {
    await page.close();
  }
}
