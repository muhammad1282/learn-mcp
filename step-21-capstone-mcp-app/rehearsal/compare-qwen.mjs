import { openStore } from "./src/store.ts";
import { compareModel, stopModel } from "./local-model.mjs";
const store = openStore(":memory:");
try {
  const e = store.snapshot().employee;
  const lesson = {
    topic: "refund",
    limit: 100,
    note: "Thank the customer for waiting. Mention supervisor review without promising a refund.",
  };
  const updated = store.mutate({
    type: "train",
    id: e.id,
    revision: e.revision,
    lesson,
  }).employee;
  const result = await compareModel(store, {
    id: e.id,
    version: updated.versions.length,
    ticket: "TC-118",
  });
  console.log("Local Qwen decision test · fictional $300 refund");
  console.log(
    "Verified facts include comparison with the employee limit, first $320 and then $100.",
  );
  console.log(result);
} finally {
  stopModel();
  store.close();
}
