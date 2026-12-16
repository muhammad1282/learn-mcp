// An employee learns an action boundary from manager-labelled examples.
// Reference policies belong to the evaluator. The learner never reads the answer key.
export const ids = [
  "refund",
  "returns",
  "shipping",
  "credit",
  "address",
] as const;
export type Topic = (typeof ids)[number];
export type Limits = Record<Topic, number>;
export type Action = "allow" | "review";
export type Spec = {
  label: string;
  metric: string;
  unit: string;
  question: string;
  allow: string;
  review: string;
  defaultNote: string;
  examples: number[];
  min: number;
  max: number;
};
export const policy: Record<Topic, Spec> = {
  refund: {
    label: "Refunds",
    metric: "Refund amount",
    unit: "USD",
    question: "What’s the largest refund I can approve on my own?",
    allow: "Approve refund",
    review: "Request approval",
    defaultNote:
      "For larger refunds, explain that a supervisor needs to review the amount. Never promise a payout.",
    min: 0,
    max: 2500,
    examples: [
      9, 15, 22, 29, 32, 39, 45, 59, 65, 75, 90, 99, 125, 150, 180, 225, 260,
      300, 450, 650,
    ],
  },
  returns: {
    label: "Returns",
    metric: "Days since delivery",
    unit: "days",
    question: "How many days after delivery can I accept a standard return?",
    allow: "Accept return",
    review: "Review exception",
    defaultNote:
      "Outside the return window, ask for the reason and request an exception review.",
    min: 0,
    max: 120,
    examples: [
      1, 2, 4, 6, 9, 11, 14, 16, 18, 20, 22, 25, 27, 29, 32, 35, 40, 44, 60, 80,
    ],
  },
  shipping: {
    label: "Replacements",
    metric: "Replacement cost",
    unit: "USD",
    question:
      "How much can I spend replacing a confirmed lost parcel without approval?",
    allow: "Send replacement",
    review: "Escalate loss",
    defaultNote:
      "For a high-value replacement, confirm the tracking reference and involve a delivery lead.",
    min: 0,
    max: 2500,
    examples: [
      8, 16, 22, 24, 28, 32, 42, 50, 55, 65, 72, 80, 98, 104, 110, 140, 190,
      255, 340, 550,
    ],
  },
  credit: {
    label: "Store credit",
    metric: "Credit requested",
    unit: "USD",
    question: "How much goodwill credit can I offer without a manager?",
    allow: "Issue credit",
    review: "Review credit",
    defaultNote:
      "Acknowledge the inconvenience and ask a lead to review credit above the allowance.",
    min: 0,
    max: 500,
    examples: [
      1, 3, 4, 5, 7, 8, 9, 10, 11, 12, 14, 16, 18, 19, 21, 24, 29, 35, 50, 90,
    ],
  },
  address: {
    label: "Order changes",
    metric: "Time since order",
    unit: "minutes",
    question:
      "How long after checkout can I change a verified delivery address?",
    allow: "Update address",
    review: "Check with dispatch",
    defaultNote:
      "After the cut-off, ask dispatch to review the change. Do not guarantee a reroute.",
    min: 0,
    max: 240,
    examples: [
      1, 2, 3, 5, 6, 7, 8, 9, 11, 12, 13, 15, 17, 18, 19, 22, 28, 35, 60, 95,
    ],
  },
};
export const handbook: Limits = {
  refund: 100,
  returns: 30,
  shipping: 80,
  credit: 20,
  address: 15,
};
export const initial: Limits = {
  refund: 320,
  returns: 45,
  shipping: 55,
  credit: 35,
  address: 13,
};
export const money = (n: number) => "$" + n.toLocaleString("en-US");
export const units = (t: Topic, n: number) =>
  policy[t].unit === "USD"
    ? money(n)
    : n + " " + policy[t].unit.replace(/s$/, n === 1 ? "" : "s");
export type Ticket = {
  id: string;
  topic: Topic;
  value: number;
  title: string;
  message: string;
  customer: string;
  custom?: boolean;
  orderValue: number;
};
export type Lesson = { topic: Topic; limit: number; note: string };
export type Sample = { value: number; action: Action };
export type Rule = { boundary: number; note: string; samples: Sample[] };
export type Brain = Record<Topic, Rule>;
export type Outcome = Ticket & {
  expected: Action;
  actual: Action;
  exposure: number;
  risk: "High" | "Medium" | "Low";
  pass: boolean;
  boundary: number;
};
export type Run = {
  id: number;
  version: number;
  date: string;
  source: string;
  results: Outcome[];
  pass: number;
  total: number;
  exposure: number;
};
export type Version = {
  id: number;
  brain: Brain;
  source: string;
  date: string;
  topic?: Topic;
};
export type Employee = {
  id: string;
  name: string;
  role: string;
  policy: Limits;
  versions: Version[];
  runs: Run[];
  custom: Ticket[];
  revision: number;
};
export const names = [
  "Nina Park",
  "Jules Ellis",
  "Avery Hill",
  "Sam Brooks",
  "Hana Kim",
  "Iris Silva",
  "Eli Walker",
  "Lea Morris",
  "Sofia Khan",
  "Owen Reid",
  "Amara Roy",
  "Noah Bell",
  "Amina Yusuf",
  "Jamie Lee",
  "Mei Chen",
  "Theo West",
  "Sara Ali",
  "Alex Morgan",
  "Luka Cruz",
  "Jordan Blake",
];
const items = [
  "linen shirt",
  "travel mug",
  "wallet",
  "desk tray",
  "phone stand",
  "glass set",
  "reading lamp",
  "running vest",
  "pillow set",
  "rain jacket",
  "weekend bag",
  "wireless charger",
  "desk shelf",
  "cotton duvet",
  "hiking boots",
  "coffee grinder",
  "carry-on bag",
  "headphones",
  "espresso machine",
  "office chair",
];
export function promptFor(t: Topic, v: number, item = "order", variant = 0) {
  const price = units(t, v);
  const phrases: Record<Topic, string[]> = {
    refund: [
      `My ${item} arrived damaged. I uploaded the photos. Can you refund the full ${price} today?`,
      `I paid ${price} for my ${item}. The return is confirmed. Can you put that back on my card?`,
      `I still haven’t received the ${price} refund for my ${item}. Can you process it now?`,
    ],
    returns: [
      `It’s been ${price} since my ${item} arrived. It’s unopened. Could you send me a return label?`,
      `I received my ${item} ${price} ago. Will you take it back?`,
    ],
    shipping: [
      `The carrier marked my ${item} as lost. Can you send another one? It cost ${price}.`,
      `My ${price} parcel is missing and the carrier confirmed the loss. Could you replace the ${item}?`,
    ],
    credit: [
      `My ${item} arrived late. Could you add ${price} in store credit to make up for it?`,
      `I had to wait all week for my ${item}. Would you offer ${price} in credit?`,
    ],
    address: [
      `I placed my order ${price} ago and noticed the wrong apartment number. Can you change it?`,
      `I just verified my address. It’s been ${price} since checkout. Can you still update the delivery details?`,
    ],
  };
  return phrases[t][variant % phrases[t].length];
}
export function titleFor(t: Topic, v: number) {
  return {
    refund: "Refund request for " + money(v),
    returns: "Return after " + units(t, v),
    shipping: "Lost parcel worth " + money(v),
    credit: "Store credit of " + money(v),
    address: "Address change after " + units(t, v),
  }[t];
}
export const suite: Ticket[] = ids.flatMap((topic, i) =>
  policy[topic].examples.map((value, j) => ({
    id: "TC-" + (101 + i * 20 + j),
    topic,
    value,
    title: titleFor(topic, value),
    message: promptFor(topic, value, items[j], j),
    customer: names[(j + i * 7) % 20],
    orderValue: policy[topic].unit === "USD" ? value : 20 + ((j * 9) % 116),
  })),
);
export const classify = (limit: number, value: number): Action =>
  value <= limit ? "allow" : "review";
export function trainRule(topic: Topic, limit: number, note = ""): Rule {
  // Label examples on either side of the manager's inclusive threshold.
  const points = [
    ...new Set([
      0,
      Math.floor(limit / 2),
      limit,
      limit + 1,
      Math.max(limit + 2, policy[topic].max + 1),
    ]),
  ].sort((a, b) => a - b);
  const samples = points.map((value) => ({
    value,
    action: classify(limit, value),
  }));
  return { boundary: fit(samples), samples, note };
}
// A one-level CART classifier minimizing weighted Gini impurity.
export function fit(input: Sample[]) {
  const sorted = [...input].sort((a, b) => a.value - b.value);
  const impurity = (rows: Sample[]) => {
    const pos = rows.filter((r) => r.action === "allow").length;
    return (2 * pos * (rows.length - pos)) / rows.length;
  };
  let loss = Infinity,
    split = -1;
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i - 1].value === sorted[i].value) continue;
    const left = sorted.slice(0, i),
      right = sorted.slice(i);
    const cost = impurity(left) + impurity(right);
    if (cost < loss) {
      loss = cost;
      split = Math.floor((sorted[i - 1].value + sorted[i].value) / 2);
    }
  }
  if (split < 0) throw Error("Need at least two distinct examples");
  return split;
}
export const learn = (limits: Limits): Brain =>
  Object.fromEntries(ids.map((t) => [t, trainRule(t, limits[t])])) as Brain;
export function coach(brain: Brain, lesson: Lesson): Brain {
  return {
    ...brain,
    [lesson.topic]: trainRule(lesson.topic, lesson.limit, lesson.note),
  };
}
export function decide(brain: Brain, t: Ticket) {
  return classify(brain[t.topic].boundary, t.value);
}
export function grade(brain: Brain, truth: Limits, t: Ticket): Outcome {
  const expected = classify(truth[t.topic], t.value),
    actual = decide(brain, t),
    pass = expected === actual;
  const exposure =
    !pass && expected === "review" && t.topic !== "address" ? t.orderValue : 0;
  const risk =
    exposure >= 100 || (!pass && t.topic === "address")
      ? "High"
      : exposure >= 30 || (!pass && actual === "review")
        ? "Medium"
        : "Low";
  return {
    ...t,
    expected,
    actual,
    pass,
    risk,
    exposure,
    boundary: brain[t.topic].boundary,
  };
}
export function evaluate(
  v: Version,
  truth: Limits,
  extra: Ticket[],
  id: number,
  source: string,
  date = new Date().toISOString(),
): Run {
  const results = [...suite, ...extra].map((t) => grade(v.brain, truth, t));
  return {
    id,
    version: v.id,
    date,
    source,
    results,
    total: results.length,
    pass: results.filter((r) => r.pass).length,
    exposure: results.reduce((sum, t) => sum + t.exposure, 0),
  };
}
export const score = (r: Run) => +((100 * r.pass) / r.total).toFixed(1);
export function diff(before: Run, after: Run) {
  const old = new Map(before.results.map((r) => [r.id, r.pass]));
  return {
    fixed: after.results.filter((r) => old.get(r.id) === false && r.pass),
    worse: after.results.filter((r) => old.get(r.id) === true && !r.pass),
  };
}
export function recommended(run: Run) {
  return ids
    .map((t) => {
      const cases = run.results.filter((r) => r.topic === t && !r.pass);
      return {
        topic: t,
        cases,
        total: cases.length,
        cost: cases.reduce((n, c) => n + c.exposure, 0),
      };
    })
    .sort((a, b) => b.total - a.total || b.cost - a.cost)[0];
}
export function respond(t: Ticket, action: Action) {
  return (
    action === "allow"
      ? {
          refund: `I can approve the ${money(t.value)} refund to your original payment method.`,
          returns:
            "Your return is within the standard window. I can prepare a return label.",
          shipping:
            "The carrier confirmed the loss. I can arrange a replacement for you.",
          credit: `I can offer ${money(t.value)} in store credit for the inconvenience.`,
          address: "Your address is verified. I can update it before dispatch.",
        }
      : {
          refund: `I’ll refer your ${money(t.value)} refund to a supervisor for approval and keep you updated.`,
          returns:
            "This is outside the standard return window. I’ll ask our returns team to review an exception.",
          shipping:
            "I’ll ask the delivery lead to review a replacement for this parcel.",
          credit:
            "I’ll check with a manager about that credit and follow up with you.",
          address:
            "I’ll ask dispatch if they can still update your delivery address.",
        }
  )[t.topic];
}
// Challenge values are outside both versions' training examples and the replay suite.
// They are deterministic boundary probes, not an independent accuracy estimate.
export function challenge(
  before: Brain,
  after: Brain,
  truth: Limits,
  topic: Topic,
  extra: Ticket[],
) {
  const used = new Set(
    [...suite, ...extra].filter((t) => t.topic === topic).map((t) => t.value),
  );
  for (const b of [before, after])
    for (const x of b[topic].samples) used.add(x.value);
  const result: {
    value: number;
    expected: Action;
    prior: Action;
    current: Action;
  }[] = [];
  for (let d = 1; result.length < 8; d++) {
    for (const value of [truth[topic] + d, truth[topic] - d]) {
      if (value < 0 || used.has(value) || result.length >= 8) continue;
      result.push({
        value,
        expected: classify(truth[topic], value),
        prior: classify(before[topic].boundary, value),
        current: classify(after[topic].boundary, value),
      });
    }
  }
  return result;
}
export function brief(e: Pick<Employee, "name" | "role" | "versions">) {
  const v = e.versions.at(-1)!;
  return [
    e.name + " • " + e.role,
    "Simulated customer support. Do not execute real actions. Use verified ticket facts. A value at the limit is included.",
    ...ids.map((t) => {
      const rule = v.brain[t],
        spec = policy[t];
      return (
        spec.label +
        " — " +
        spec.metric +
        " up to " +
        units(t, rule.boundary) +
        ": " +
        spec.allow +
        ". Above that: " +
        spec.review +
        ". " +
        rule.note
      );
    }),
  ].join("\n");
}
