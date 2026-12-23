import { need, type Draft, type Line, type State } from "./tenant.ts";
export type Box = {
  get: <T>(key: string) => T | undefined;
  set: (key: string, data: unknown) => void;
};
export function stateMachine(box: Box, clock = () => Date.now()): State {
  const empty = (): Draft => ({
    items: [],
    customer: "",
    expires: 0,
    version: crypto.randomUUID(),
  });
  return {
    async draft(op, customer, item, expected) {
      let d = box.get<Draft>("cart") ?? empty();
      if (d.expires <= clock()) d = empty();
      if (op === "clear" && (!expected || d.version === expected)) d = empty();
      if (op === "add" && item && customer) {
        need(
          !d.customer || d.customer === customer,
          "Submit or clear the current customer draft first.",
        );
        const total =
          (d.items.find((x) => x.product === item.product)?.quantity ?? 0) +
          item.quantity;
        need(total <= 10000, "Draft quantity exceeds 10000.");
        const items = [
          ...d.items.filter((x) => x.product !== item.product),
          { ...item, quantity: total },
        ];
        need(items.length <= 20, "Draft has 20 products.");
        d = {
          customer,
          items,
          version: crypto.randomUUID(),
          expires: clock() + 86400000,
        };
      }
      box.set("cart", d);
      return d;
    },
    async consume(max, cost, period) {
      const prev = box.get<{ period: string; used: number }>("meter");
      const used = prev?.period === period ? prev.used : 0;
      if (used + cost > max) return { ok: false, used };
      box.set("meter", { period, used: used + cost });
      return { ok: true, used: used + cost };
    },
    async useOnce(nonce) {
      const seen = box.get<Record<string, number>>("confirm") ?? {};
      for (const k in seen) if (seen[k] < clock()) delete seen[k];
      if (seen[nonce]) return false;
      seen[nonce] = clock() + 200000;
      box.set("confirm", seen);
      return true;
    },
  };
}
