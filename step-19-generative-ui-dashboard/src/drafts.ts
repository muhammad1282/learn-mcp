import { need, tenantObjectName, type Session } from "./tenant.ts";
import type { Register } from "./register.ts";
import { insertOrder, item, customer } from "./sales.ts";
export function drafts({ a, io }: Session, add: Register) {
  const state = io.state(tenantObjectName(a));
  add(
    "add_to_draft",
    "Add one product to your private order draft. Expires 24 hours after the last edit.",
    { customer, ...item.shape },
    async (p) => ({
      draft: await state.draft("add", p.customer, {
        product: p.product,
        quantity: p.quantity,
      }),
    }),
    { write: true },
  );
  add(
    "view_draft",
    "See your current draft and version before changing it.",
    {},
    async () => ({ draft: await state.draft("show") }),
  );
  add(
    "clear_draft",
    "Discard the items in your current private draft.",
    {},
    async () => ({ draft: await state.draft("clear") }),
    { write: true, destructive: true },
  );
  add(
    "submit_draft",
    "Save your private draft once as an order. Review prices first.",
    {},
    async () => {
      const d = await state.draft("show");
      need(d.items.length, "Add a line before submitting.");
      const order = await io.work(a, (db) =>
        insertOrder(db, a, d.customer, d.items, "D-" + d.version),
      );
      await state.draft("clear", undefined, undefined, d.version);
      return order;
    },
    { write: true, costly: true },
  );
}
