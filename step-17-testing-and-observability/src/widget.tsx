import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { App } from "@modelcontextprotocol/ext-apps";
const step: number = 17;
const host =
  document.documentElement.dataset.mode === "host"
    ? new App({ name: "Stockroom", version: "1.0.0" }, {})
    : null;
type Data = Record<string, any>;
type Call = (name: string, args?: Data) => void;
const num = (x: number) =>
  x.toLocaleString("en-US", { maximumFractionDigits: 2 });
const example: Data = {
  customer: "C1",
  product: "P1",
  quantity: 2,
  year: 2026,
  startYear: 2025,
  endYear: 2026,
  group: "month",
  query: "What discount can I offer?",
  question: "top_products",
  items: [{ product: "P1", quantity: 2 }],
  document: "shipping",
  text: "Delivery takes two days.",
  kind: "order.created",
  watch: true,
  csv: "customer,product,quantity\nC1,P1,3\nC2,P2,5",
  currency: "PKR",
  threshold: 5000,
  fiscalStart: 1,
  target: 6000,
  terms: "Catalog codes",
  signoff: "Admin",
  accept: true,
  plan: "team",
};
function Table({ rows }: { rows: Data[] }) {
  const [key, set] = useState(""),
    [asc, toggle] = useState(true),
    [filter, find] = useState("");
  if (!rows.length) return <p>No matching records.</p>;
  const keys = Object.keys(rows[0]);
  const values = rows
    .filter((r) =>
      JSON.stringify(r).toLowerCase().includes(filter.toLowerCase()),
    )
    .sort((a, b) =>
      key
        ? (asc ? 1 : -1) *
          String(a[key]).localeCompare(String(b[key]), "en", { numeric: true })
        : 0,
    );
  return (
    <>
      <input
        type="search"
        placeholder="Filter this page"
        value={filter}
        onChange={(e) => find(e.target.value)}
      />
      <table>
        <thead>
          <tr>
            {keys.map((k) => (
              <th key={k}>
                <button
                  onClick={() => {
                    set(k);
                    toggle(key !== k || !asc);
                  }}
                >
                  {k.replaceAll("_", " ")} {k === key ? (asc ? "↑" : "↓") : "↕"}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {values.map((r, i) => (
            <tr key={i}>
              {keys.map((k) => (
                <td key={k}>
                  {typeof r[k] === "object"
                    ? JSON.stringify(r[k])
                    : String(r[k])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
function Chart({ rows, call }: { rows: Data[]; call: Call }) {
  const [index, pick] = useState(-1);
  if (!rows.length) return <p>No sales for this period.</p>;
  const high = Math.max(...rows.map((r) => r.amount), 1),
    r = rows[index] ?? rows.find((x) => x.amount === high) ?? rows[0];
  const period = /^\d{4}-\d\d$/.test(r.label);
  return (
    <>
      <div className="bars">
        {rows.map((x, i) => (
          <button
            key={i}
            className={r === x ? "active" : ""}
            style={{ height: (x.amount * 94) / high + 1 + "%" }}
            onClick={() => pick(i)}
            aria-label={x.label + " " + num(x.amount)}
            title={x.label + " · " + num(x.amount)}
          >
            <span>
              {period
                ? new Date(x.label + "-01T12:00Z").toLocaleString("en", {
                    month: "short",
                    timeZone: "UTC",
                  })
                : x.label.slice(0, 9)}
            </span>
          </button>
        ))}
      </div>
      <p className="detail">
        <strong>
          {r.label} · {num(r.amount)}
        </strong>{" "}
        &nbsp; {num(r.orders)} orders · {num(r.units)} units
      </p>
      {period && (
        <button
          onClick={() =>
            call("list_orders", {
              from: r.label + "-01",
              to: new Date(Date.UTC(+r.label.slice(0, 4), +r.label.slice(5), 0))
                .toISOString()
                .slice(0, 10),
            })
          }
        >
          View month’s orders →
        </button>
      )}
    </>
  );
}
function KPI({ label, value }: { label: string; value: string }) {
  return (
    <article>
      <small>{label}</small>
      <strong>{value}</strong>
    </article>
  );
}
function Form({ d, call }: { d: Data; call: Call }) {
  const [customer, buyer] = useState(d.customers[0]?.customer_id),
    [product, select] = useState(d.products[0]?.product_id),
    [q, amount] = useState(1);
  return (
    <section>
      <h2>Record a sale</h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          call("create_order", { customer, items: [{ product, quantity: q }] });
        }}
      >
        <label>
          Customer
          <select value={customer} onChange={(e) => buyer(e.target.value)}>
            {d.customers.map((c: Data) => (
              <option key={c.customer_id} value={c.customer_id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Product
          <select value={product} onChange={(e) => select(e.target.value)}>
            {d.products.map((p: Data) => (
              <option key={p.product_id} value={p.product_id}>
                {p.name} · {p.price}
              </option>
            ))}
          </select>
        </label>
        <label>
          Quantity
          <input
            type="number"
            min="1"
            max="10000"
            required
            value={q || ""}
            onChange={(e) => amount(+e.target.value)}
          />
        </label>
        <button className="primary">
          Record order ·{" "}
          {num(
            q *
              Number(
                d.products.find((p: Data) => p.product_id === product)?.price,
              ),
          )}
        </button>
      </form>
      <p className="sub">
        Check the buyer and quantity before recording. Prices are checked again
        on save.
      </p>
    </section>
  );
}
function Report({ d, call }: { d: Data; call: Call }) {
  const args = { run: d.id };
  return (
    <section>
      <h2>Sales report · {d.status}</h2>
      <p>{d.reason || d.id}</p>
      <progress value={d.progress || 0} max="100" />
      <div className="row">
        <button onClick={() => call("get_report_status", args)}>
          Refresh report
        </button>
        {d.status === "waiting" && (
          <button onClick={() => call("approve_report", args)}>
            Approve publication
          </button>
        )}
        {d.status === "input_required" && (
          <button
            onClick={() => call("answer_report", { ...args, accept: true })}
          >
            Confirm range
          </button>
        )}
        {step >= 14 &&
          ["queued", "input_required", "waiting"].includes(d.status) && (
            <button onClick={() => call("cancel_report", args)}>Cancel</button>
          )}
      </div>
      {d.summary &&
        Object.entries(d.summary).map(([k, v]) => (
          <div key={k}>
            <h3>{k}</h3>
            <Table
              rows={Object.entries(v as Data).map(([label, amount]) => ({
                label,
                amount,
              }))}
            />
          </div>
        ))}
    </section>
  );
}
function Explorer({ tools, call }: { tools: Data[]; call: Call }) {
  const [tool, setTool] = useState<Data>(),
    [args, set] = useState("{}"),
    [bad, error] = useState(false);
  return (
    <section>
      <h2>Tool explorer</h2>
      <select
        aria-label="Tool"
        value={tool?.name || ""}
        onChange={(e) => {
          const t = tools.find((x) => x.name === e.target.value);
          setTool(t);
          set(
            JSON.stringify(
              Object.fromEntries(
                (t?.schema.required ?? []).map((k: string) => [
                  k,
                  example[k] ?? "",
                ]),
              ),
              null,
              2,
            ),
          );
        }}
      >
        <option value="">Choose a tool</option>
        {tools.map((t) => (
          <option key={t.name}>{t.name}</option>
        ))}
      </select>
      {tool && (
        <>
          <p>{tool.description}</p>
          <textarea
            rows={5}
            value={args}
            aria-label="JSON arguments"
            onChange={(e) => set(e.target.value)}
          />
          <button
            onClick={() => {
              try {
                call(tool.name, JSON.parse(args));
                error(false);
              } catch {
                error(true);
              }
            }}
          >
            Run tool
          </button>
          {bad && " Check JSON formatting."}
        </>
      )}
    </section>
  );
}
function Workspace() {
  const [catalog, load] = useState<Data>({}),
    [d, display] = useState<Data>({}),
    [busy, wait] = useState(false),
    [err, warn] = useState(""),
    [explore, toggle] = useState(false),
    [word, type] = useState("");
  const [last, save] = useState<{ name: string; args: Data }>({
    name: "",
    args: {},
  });
  const receive = (r: Data) => {
    if (!r.structuredContent)
      throw Error(r.content?.[0]?.text || r.error || "No data. Sign in again.");
    const action = r.structuredContent.reportAction;
    if (r.structuredContent.pending && action &&
        ["start_sales_report", "generate_sales_report"].includes(action.name)) {
      save({ name: action.name, args: action.args });
    }
    display(r.structuredContent);
    type("");
  };
  async function call(name: string, args: Data = {}) {
    if (busy) return;
    wait(true);
    warn("");
    try {
      const r = host
        ? await host.callServerTool({ name, arguments: args })
        : await fetch("/call", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ name, args }),
          }).then((r) => r.json());
      receive(r as Data);
      if (!args.confirmation) save({ name, args });
    } catch (e) {
      warn(e instanceof Error ? e.message : "Check your connection.");
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    if (host) {
      host.ontoolresult = (r) => {
        try {
          receive(r);
        } catch {
          warn("No result from the host.");
        }
      };
      host.connect().catch(() => warn("Host connection failed."));
      return;
    }
    fetch("/tools")
      .then((r) => r.json())
      .then((value) => {
        const c = value as Data;
        load(c);
        if (
          location.pathname === "/plans" &&
          step === 20 &&
          c.tools.some((t: Data) => t.name === "get_my_plan")
        )
          call("get_my_plan");
        else if (step >= 19) call("sales_dashboard");
        else call("get_sales_summary", { group: "month" });
      })
      .catch(() => warn("Open /login to reconnect."));
  }, []);
  const s = d.screen;
  return (
    <>
      <header>
        <svg
          viewBox="0 0 32 32"
          fill="none"
          stroke="#b9ed98"
          strokeWidth="2.4"
          aria-hidden="true"
        >
          <path d="M2 9 16 2 30 9 16 16Z M2 16 16 23 30 16 M2 23 16 30 30 23" />
        </svg>
        <strong>Stockroom</strong> / {String(step).padStart(2, "0")}
        <span>
          {catalog.company} {catalog.role}
        </span>
        {!host && <a href="/choose">Switch company</a>}
      </header>
      <main aria-busy={busy}>
        <nav>
          {step >= 19 && (
            <button
              className={s === "dashboard" ? "on" : ""}
              onClick={() => call("sales_dashboard")}
            >
              Overview
            </button>
          )}
          {["month", "product", "customer"].map((g) => (
            <button
              key={g}
              onClick={() => call("get_sales_summary", { group: g })}
            >
              By {g}
            </button>
          ))}
          <button onClick={() => call("list_orders")}>Orders</button>
          <button onClick={() => call("open_order_form")}>+ New order</button>
          {step >= 13 && (
            <button onClick={() => call("start_sales_report", { year: 2026 })}>
              Start 2026 report
            </button>
          )}
          {step === 20 &&
            catalog.tools?.some((t: Data) => t.name === "get_my_plan") && (
              <button onClick={() => call("get_my_plan")}>Plan</button>
            )}
          {catalog.tools && (
            <button
              className={explore ? "on" : ""}
              onClick={() => toggle(!explore)}
            >
              All tools
            </button>
          )}
        </nav>
        {explore && <Explorer tools={catalog.tools} call={call} />}
        <div role="status">
          {busy ? "Working…" : err && <aside>{err}</aside>}
        </div>
        {d.pending ? (
          <aside>
            <p>{d.message}</p>Type <b>{d.expected}</b> to continue.{" "}
            <input
              aria-label="Confirmation"
              value={word}
              onChange={(e) => type(e.target.value)}
            />{" "}
            <button
              disabled={!last.name || word !== d.expected || busy}
              onClick={() =>
                call(last.name, {
                  ...last.args,
                  confirmation: d.confirmation,
                  word,
                })
              }
            >
              Confirm
            </button>{" "}
            <button onClick={() => display({})}>Dismiss</button>
          </aside>
        ) : s === "form" ? (
          <Form d={d} call={call} />
        ) : s === "report" ? (
          <Report d={d} call={call} />
        ) : s === "plan" ? (
          <section>
            <h2>
              {d.plan} · {d.active ? "Active" : "Paused"}
            </h2>
            <progress value={d.used} max={d.max} />
            <p>
              {d.used} of {d.max} units this month · test mode
            </p>
            {catalog.role === "admin" && (
              <button onClick={() => call("upgrade_plan", { plan: "team" })}>
                Preview Team checkout
              </button>
            )}
          </section>
        ) : s === "dashboard" || s === "chart" ? (
          <>
            <h1>Sales {d.year || "overview"}</h1>
            {s === "dashboard" && (
              <div className="cards">
                <KPI label={"Revenue · " + d.currency} value={num(d.revenue)} />
                <KPI label="Orders" value={num(d.orders)} />
                <KPI
                  label="Average order"
                  value={num(d.orders ? d.revenue / d.orders : 0)}
                />
              </div>
            )}
            <section>
              <h2>Revenue</h2>
              <Chart rows={d.rows} call={call} />
            </section>
            <section>
              <h2>{d.products ? "Product performance" : "Breakdown"}</h2>
              <Table rows={d.products || d.rows} />
            </section>
          </>
        ) : d.rows?.length !== undefined ? (
          <section>
            <h2>{s === "orders" ? "Order history" : "Results"}</h2>
            {s === "orders" && d.matchingCount != null && (
              <p>All matching orders: {d.matchingCount} · Whole-order total: {num(d.matchingAmount)}</p>
            )}
            <Table rows={d.rows} />
            {d.next && (
              <button
                onClick={() =>
                  call("list_orders", { ...(d.filters ?? last.args), cursor: d.next })
                }
              >
                Next orders →
              </button>
            )}
          </section>
        ) : Object.keys(d).length ? (
          <section>
            {d.total && d.id ? (
              <h2>
                Order saved · {d.id} · {num(d.total)}
              </h2>
            ) : (
              <pre>{JSON.stringify(d, null, 2)}</pre>
            )}
            {typeof d.url === "string" &&
              d.url.startsWith("https://checkout.stripe.com/") && (
                <a href={d.url} target="_blank" rel="noreferrer">
                  Open test checkout
                </a>
              )}
          </section>
        ) : null}
        <small>Stockroom · Training workspace · Sample records</small>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<Workspace />);
