import { flow } from "../test/flow.mjs";

// Require two successful positive controls. A timeout or an expired token
// must never count as an isolation denial. Never log tokens or order data.
export async function verifyIsolation(rpc, cedar, river) {
  if (
    !cedar.token ||
    !river.token ||
    cedar.token === river.token ||
    !cedar.order ||
    !river.order ||
    cedar.order === river.order
  ) {
    throw Error(
      "Provide distinct staging accounts and distinct private order IDs.",
    );
  }
  const read = (actor, order) =>
    rpc(actor.token, "tools/call", {
      name: "get_order",
      arguments: { id: order },
    });
  for (const [owner, other] of [
    [cedar, river],
    [river, cedar],
  ]) {
    const own = await read(owner, owner.order);
    const rows = own?.structuredContent?.rows;
    if (
      own?.isError ||
      !Array.isArray(rows) ||
      !rows.length ||
      !rows.every((row) => row.order_id === owner.order)
    ) {
      throw Error(
        "Own-company read failed. Check staging fixtures and token expiry.",
      );
    }
    const denied = await read(other, owner.order);
    if (
      denied?.isError !== true ||
      denied.structuredContent ||
      denied._meta?.data ||
      denied.content?.length !== 1 ||
      denied.content[0].type !== "text" ||
      denied.content[0].text !==
        "Record unavailable. Check the ID in this company."
    ) {
      throw Error(
        "Expected the cross-company read to return the generic missing-record response.",
      );
    }
  }
}

if (import.meta.main) {
  const {
    APP_ORIGIN: site,
    STAGING_CEDAR_TOKEN,
    STAGING_RIVER_TOKEN,
    CEDAR_TEST_ORDER,
    RIVER_TEST_ORDER,
  } = process.env;
  const step = new URL("../", import.meta.url).pathname
    .split("/")
    .at(-2)
    .slice(5, 7);
  if (
    process.env.STOCKROOM_STAGE !== "staging" ||
    !new RegExp(
      "^https://learn-mcp-step-" +
        step +
        "-staging\\.[a-z0-9-]+\\.workers\\.dev$",
    ).test(site)
  ) {
    throw Error("Use the step's HTTPS staging workers.dev origin.");
  }
  const { rpc } = flow({
    io: { site },
    request(req) {
      if (req.url !== site + "/mcp") throw Error("Unexpected staging endpoint");
      req.headers.delete("host");
      return fetch(req, {
        redirect: "error",
        signal: AbortSignal.timeout(15000),
      });
    },
  });
  try {
    await verifyIsolation(
      rpc,
      { token: STAGING_CEDAR_TOKEN, order: CEDAR_TEST_ORDER },
      { token: STAGING_RIVER_TOKEN, order: RIVER_TEST_ORDER },
    );
    console.log(
      "Both staging companies read their own order and were denied the other's.",
    );
  } catch {
    console.error(
      "Staging isolation verification failed. Check the two scoped tokens and unique test orders.",
    );
    process.exitCode = 1;
  }
}
