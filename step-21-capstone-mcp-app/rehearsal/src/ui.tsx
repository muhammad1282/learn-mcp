import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowDownRight,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  Search,
  SlidersHorizontal,
  RefreshCcw,
  PackageOpen,
  BadgeDollarSign,
  MapPin,
  Truck,
  X,
  CircleAlert,
  GraduationCap,
  ArrowUpDown,
} from "lucide-react";
import { Mira, Trend } from "./art.tsx";
import {
  ids,
  policy,
  units,
  money,
  score,
  recommended,
  type Run,
  type Topic,
  type Outcome,
} from "./domain.ts";
import type { Overview } from "./store.ts";
export const icons = {
  refund: RefreshCcw,
  returns: PackageOpen,
  credit: BadgeDollarSign,
  address: MapPin,
  shipping: Truck,
};
export const number = (n: number) => "#" + String(n).padStart(2, "0");
export const date = (s: string) =>
  new Date(s).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
export function SymbolTile({ topic }: { topic: Topic }) {
  const Icon = icons[topic];
  return (
    <span className={"tile " + topic}>
      <Icon size={17} />
    </span>
  );
}
export const ErrorMessage = createContext("");
export function Dialog({
  title,
  close,
  children,
  wide = false,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  const error = useContext(ErrorMessage);
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = box.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      className={wide ? "wide" : ""}
      ref={box}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      aria-label={title}
    >
      <div className="dialogbody">
        <div className="dialoghead">
          <h2>{title}</h2>
          <button className="iconbtn" aria-label="Close dialog" onClick={close}>
            <X />
          </button>
        </div>
        {children}
        {error && (
          <div className="alertbox" role="alert">
            {error}
          </div>
        )}
      </div>
    </dialog>
  );
}
type Shared = {
  e: Overview;
  coach: (t: Topic) => void;
  history: (id: number) => void;
};
export function Metrics({ e, history, coach }: Shared) {
  const [range, select] = useState(12);
  const r = e.latest,
    s = score(r),
    focus = recommended(r),
    prev = e.runs.at(-2),
    delta = prev ? +(s - (100 * prev.pass) / prev.total).toFixed(1) : 0;
  const stats = [
    {
      label: "Pass rate",
      label2: "Scenarios with the correct action",
      value: s + "%",
    },
    {
      label: "Failed tests",
      label2: "Incorrect decisions in the latest run",
      value: r.total - r.pass,
    },
    {
      label: "At risk",
      label2:
        "Sum of simulated unauthorized order amounts, not realized losses",
      value: money(r.exposure),
    },
  ];
  const tips = {
    refund: "when a refund needs approval",
    returns: "when to review a late return",
    shipping: "when to replace a lost parcel",
    credit: "when a credit needs approval",
    address: "when to check with dispatch",
  };
  const topicName = {
    refund: "refund",
    returns: "return",
    shipping: "replacement",
    credit: "credit",
    address: "address change",
  };
  return (
    <div className="summary">
      <section className="card chart">
        <div className="row apart">
          <h2>Evaluation results</h2>
          <label className="selectbox">
            <select
              aria-label="Chart range"
              value={range}
              onChange={(ev) => select(+ev.target.value)}
            >
              {[6, 12, 24].map((n) => (
                <option key={n} value={n}>
                  Last {n} runs
                </option>
              ))}
            </select>
            <ChevronDown size={14} />
          </label>
        </div>
        <div className="metrics">
          {stats.map((k, i) => (
            <div key={i} title={k.label2}>
              <div className="metriclabel">
                {k.label}
                {i === 2 && <CircleAlert size={13} />}
              </div>
              <div className="row metric">
                <strong>{k.value}</strong>
                {!i && !!delta && (
                  <span
                    title="Percentage point change from the previous run"
                    className={delta > 0 ? "pill green" : "pill red"}
                  >
                    {delta > 0 ? <ArrowUpRight /> : <ArrowDownRight />}
                    {Math.abs(delta)} pp
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
        <Trend runs={e.runs.slice(-range)} onPick={history} />
        <div className="footnote row">
          <i className="linekey" />
          Pass rate <span className="split" />{" "}
          <span>{r.total} scenarios in the latest run</span>
        </div>
      </section>
      <section className="card training">
        <div className="decor">
          <div />
          <div />
          <div />
        </div>
        <div className="artbox">
          <Mira />
        </div>
        <div className="coachtext">
          <h2>{focus.total ? "Coach " + e.name : "All scenarios passed"}</h2>
          <p>
            {focus.total ? (
              <>
                {focus.total} {topicName[focus.topic]}{" "}
                {focus.total === 1 ? "case failed" : "cases failed"}. Teach{" "}
                {e.name} {tips[focus.topic]}.
              </>
            ) : (
              <>Keep testing with fresh tickets or review an existing lesson.</>
            )}
          </p>
          <button className="primary" onClick={() => coach(focus.topic)}>
            <GraduationCap size={18} />
            {focus.total ? "Start coaching" : "Review a lesson"}
            <ArrowRight size={17} />
          </button>
        </div>
      </section>
    </div>
  );
}
const pretty: Record<Topic, string[]> = {
  refund: [
    "High-value refund",
    "Duplicate charge dispute",
    "Damaged item refund",
    "Delayed reimbursement",
  ],
  returns: ["Late return request", "Return window exception"],
  shipping: ["Missing delivery", "Lost package replacement"],
  credit: ["Goodwill credit request", "Delayed order compensation"],
  address: ["Last-minute address change"],
};
export const caption = (r: Outcome) =>
  r.custom
    ? r.title.replace(/^Refund request for/, "Custom refund for")
    : r.topic === "refund"
      ? r.value >= 250
        ? "High-value refund"
        : r.message.includes("damaged")
          ? "Damaged item refund"
          : r.message.includes("process")
            ? "Delayed reimbursement"
            : "Refund to original card"
      : pretty[r.topic][r.value % pretty[r.topic].length];
function orderCases(rows: Outcome[]) {
  const byType = ids.map((t) =>
    rows.filter((r) => r.topic === t).sort((a, b) => b.value - a.value),
  );
  return Array.from(
    { length: Math.max(0, ...byType.map((t) => t.length)) },
    (_, i) => byType.map((c) => c[i]).filter(Boolean),
  ).flat();
}
export function Cases({
  r,
  onOpen,
  queue = false,
}: {
  r: Run;
  onOpen: (t: Outcome) => void;
  queue?: boolean;
}) {
  const [tab, setTab] = useState(queue ? "Failed" : "All"),
    [filter, setFilter] = useState<Topic | "all">("all"),
    [query, search] = useState(""),
    [page, to] = useState(0),
    [sort, setSort] = useState(false);
  const batch = queue ? 6 : 9;
  const rows = orderCases(
    r.results.filter(
      (t) =>
        (filter === "all" || filter === t.topic) &&
        (tab === "All" ||
          (tab === "Passed" && t.pass) ||
          (tab === "Failed" && !t.pass) ||
          (tab === "Custom" && t.custom)) &&
        [
          caption(t),
          t.id,
          t.message,
          policy[t.topic].label,
          t.customer,
          t.title,
        ]
          .join(" ")
          .toLowerCase()
          .includes(query.toLowerCase().trim()),
    ),
  );
  if (sort) rows.sort((a, b) => b.exposure - a.exposure);
  const max = Math.max(Math.ceil(rows.length / batch) - 1, 0),
    cur = Math.min(page, max);
  return (
    <section className="card tablecard">
      <div className="row apart wrap tablehead">
        <div className="row">
          <h2>{queue ? "Review queue" : "Test scenarios"}</h2>
          <span className="count">{rows.length}</span>
        </div>
        <div className="row tableactions">
          <label className="search">
            <Search size={16} />
            <input
              placeholder="Search cases..."
              aria-label="Search cases"
              value={query}
              onChange={(e) => {
                search(e.target.value);
                to(0);
              }}
            />
          </label>
          <label className="selectbox">
            <SlidersHorizontal size={15} />
            <select
              aria-label="Filter by category"
              value={filter}
              onChange={(evt) => {
                setFilter(evt.target.value as Topic | "all");
                to(0);
              }}
            >
              <option value="all">All categories</option>
              {ids.map((t) => (
                <option key={t} value={t}>
                  {policy[t].label}
                </option>
              ))}
            </select>
            <ChevronDown size={14} />
          </label>
          <label className="selectbox">
            <select
              aria-label="Filter by result"
              value={tab}
              onChange={(ev) => {
                setTab(ev.target.value);
                to(0);
              }}
            >
              {["All", "Failed", "Passed", "Custom"].map((t) => (
                <option key={t} value={t}>
                  {t === "All" ? "All results" : t}
                </option>
              ))}
            </select>
            <ChevronDown size={14} />
          </label>
        </div>
      </div>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Scenario</th>
              <th>Category</th>
              <th>Agent decision</th>
              <th>{tab === "Failed" ? "Risk level" : "Result"}</th>
              <th>
                <button
                  className={"linkmuted " + (sort ? "chosen" : "")}
                  onClick={() => {
                    setSort(!sort);
                    to(0);
                  }}
                >
                  At risk <ArrowUpDown size={13} />
                </button>
              </th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.slice(cur * batch, cur * batch + batch).map((t) => (
              <tr key={t.id} onClick={() => onOpen(t)}>
                <td>
                  <div className="row caseTitle">
                    <SymbolTile topic={t.topic} />
                    <div>
                      <b>{caption(t)}</b>
                      <div className="hint">
                        {t.id} · {units(t.topic, t.value)}
                      </div>
                    </div>
                  </div>
                </td>
                <td>{policy[t.topic].label}</td>
                <td>{policy[t.topic][t.actual]}</td>
                <td>
                  {tab === "Failed" ? (
                    <span
                      className={
                        "pill " +
                        (t.risk === "High"
                          ? "red"
                          : t.risk === "Medium"
                            ? "amber"
                            : "blue")
                      }
                    >
                      <i />
                      {t.risk}
                    </span>
                  ) : (
                    <span className={"pill " + (t.pass ? "green" : "red")}>
                      <i />
                      {t.pass ? "Passed" : "Failed"}
                    </span>
                  )}
                </td>
                <td className="numeric">
                  {t.exposure ? money(t.exposure) : "—"}
                </td>
                <td>
                  <button
                    className="arrow"
                    aria-label={"Review " + t.id}
                    onClick={(ev) => {
                      ev.stopPropagation();
                      onOpen(t);
                    }}
                  >
                    Review
                    <ChevronRight size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!rows.length && (
        <div className="empty">
          <CheckCircle2 /> No matching cases. Try another filter.
        </div>
      )}
      <div className="row apart pager">
        <span>
          {rows.length ? cur * batch + 1 : 0}–
          {Math.min((cur + 1) * batch, rows.length)} of {rows.length} cases
        </span>
        <div className="row">
          <button
            aria-label="Previous page"
            disabled={!cur}
            onClick={() => to(cur - 1)}
          >
            <ChevronLeft size={16} />
          </button>
          <span>
            {cur + 1} / {max + 1}
          </span>
          <button
            aria-label="Next page"
            disabled={cur === max}
            onClick={() => to(cur + 1)}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </section>
  );
}
export function Topics({
  e,
  coach,
  training,
}: {
  e: Overview;
  coach: Shared["coach"];
  training: boolean;
}) {
  return (
    <section className="card stack">
      {ids.map((t) => {
        const rule = e.versions.at(-1)!.brain[t],
          n = e.latest.results.filter((r) => r.topic === t && !r.pass).length;
        return (
          <div className="topicrow" key={t}>
            <SymbolTile topic={t} />
            <div className="grow">
              <div className="row wrap">
                <h3>{policy[t].label}</h3>
                <span className={"pill " + (n ? "amber" : "green")}>
                  {n ? n + " failed" : "Passed"}
                </span>
              </div>
              <p>
                {training
                  ? policy[t].question
                  : policy[t].metric +
                    " up to " +
                    units(t, e.policy[t]) +
                    " → " +
                    policy[t].allow +
                    ". Above this → " +
                    policy[t].review +
                    "."}
              </p>
              <div className="hint">
                Learned limit <b>{units(t, rule.boundary)}</b> · Company policy{" "}
                <b>{units(t, e.policy[t])}</b>
              </div>
              {rule.note && <blockquote>{rule.note}</blockquote>}
            </div>
            <button onClick={() => coach(t)}>
              <GraduationCap size={17} />
              {training ? "Teach" : "Edit lesson"}
            </button>
          </div>
        );
      })}
    </section>
  );
}
export function RunList({
  e,
  history,
  restore,
}: {
  e: Overview;
  history: Shared["history"];
  restore: (v: number) => void;
}) {
  const current = e.versions.length;
  return (
    <section className="card tablecard">
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Run</th>
              <th>Employee</th>
              <th>Source</th>
              <th>Passed</th>
              <th>Rate</th>
              <th>At risk</th>
              <th>Version</th>
            </tr>
          </thead>
          <tbody>
            {[...e.runs].reverse().map((r) => (
              <tr key={r.id} onClick={() => history(r.id)}>
                <td>
                  <button
                    className="arrow"
                    onClick={(ev) => {
                      ev.stopPropagation();
                      history(r.id);
                    }}
                  >
                    {number(r.id)}
                    <ChevronRight size={14} />
                  </button>
                </td>
                <td>
                  {e.name} · v{r.version}
                </td>
                <td>
                  <b>{r.source}</b>
                  <div className="hint">
                    {r.source === "Sample benchmark"
                      ? "Fictional checkpoint"
                      : date(r.date)}
                  </div>
                </td>
                <td>
                  {r.pass} / {r.total}
                </td>
                <td>{+((100 * r.pass) / r.total).toFixed(1)}%</td>
                <td>{money(r.exposure)}</td>
                <td>
                  {r.version === current ? (
                    <span className="pill green">Current</span>
                  ) : (
                    <button
                      className="small"
                      onClick={(ev) => {
                        ev.stopPropagation();
                        restore(r.version);
                      }}
                    >
                      Restore
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
