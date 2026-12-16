import { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Sparkles,
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  ChevronsUpDown,
  CircleHelp,
  Download,
  GraduationCap,
  History,
  LayoutGrid,
  LoaderCircle,
  PanelLeft,
  Play,
  Plus,
  RefreshCcw,
  RotateCcw,
  Search,
  Settings2,
  ShieldCheck,
  UserRoundPlus,
  Upload,
  UsersRound,
  X,
  Monitor,
  Layers,
} from "lucide-react";
import { api, host, type Data } from "./client.ts";
import { Mark, Mira } from "./art.tsx";
import {
  Cases,
  Metrics,
  Topics,
  RunList,
  Dialog,
  ErrorMessage,
  number,
} from "./ui.tsx";
import { CaseDialog, Scenario, CoachDialog, Create } from "./forms.tsx";
import { ChooseRole, Studio, type Destination } from "./studio.tsx";
import {
  brief,
  ids,
  policy,
  recommended,
  type Outcome,
  type Run,
  type Topic,
} from "./domain.ts";
import type { Overview } from "./store.ts";
const nav = [
  ["Overview", LayoutGrid],
  ["Test runs", History],
  ["Scenarios", Layers],
  ["Training", GraduationCap],
  ["Playbook", BookOpen],
] as const;
type Section = (typeof nav)[number][0];
type Modal =
  | {
      kind:
        | "help"
        | "employee"
        | "scenario"
        | "settings"
        | "search"
        | "new"
        | "support";
    }
  | { kind: "case"; item: Outcome; run: Run }
  | { kind: "train"; topic: Topic; employee: Overview; seed?: Outcome }
  | { kind: "restore"; version: number };
function Guide({ close }: { close: () => void }) {
  return (
    <Dialog close={close} title="How Rehearsal works" wide>
      <div className="guide">
        <div>
          <span>+</span>
          <div>
            <h3>Import an existing employee</h3>
            <p>
              Use Import &amp; test to rehearse instructions on local Qwen or to
              check actual answers from another app. Only a local copy changes
              here.
            </p>
          </div>
        </div>
        <div>
          <span>+</span>
          <div>
            <h3>Build an AI employee</h3>
            <p>
              Choose Build AI employee for video, sales or a custom writing
              role. Run a task, review the draft and teach a correction. Pick
              Customer support for the separate 100-ticket exercise below.
            </p>
          </div>
        </div>
        <div>
          <span>1</span>
          <div>
            <h3>Evaluate</h3>
            <p>
              Mira is a simulated support employee. Each structured ticket has
              an amount or elapsed time. The employee’s decision model chooses
              an action, then the evaluator scores it against separate company
              limits. The first 12 checkpoints are fictional benchmarks.
            </p>
          </div>
        </div>
        <div>
          <span>2</span>
          <div>
            <h3>Investigate</h3>
            <p>
              Open a case in the review queue. Compare the decision with company
              policy. At risk is the sum of amounts for unapproved refunds,
              returns and credit. These are hypothetical exposures. No money
              moves.
            </p>
          </div>
        </div>
        <div>
          <span>3</span>
          <div>
            <h3>Coach</h3>
            <p>
              Answer a question and give a reply instruction. Rehearsal makes
              labelled examples around your answer and fits a small decision
              tree for that category. The AI opening uses your instruction when
              you choose Qwen. This does not modify the language model’s
              weights.
            </p>
          </div>
        </div>
        <div>
          <span>4</span>
          <div>
            <h3>Replay</h3>
            <p>
              Preview gains and regressions. Train and retest on the same cases.
              Add a fresh scenario to check generalization. Use Test runs to
              restore prior decisions. A perfect score only covers the tested
              rules.
            </p>
          </div>
        </div>
      </div>
      <div className="actions">
        <button className="primary" onClick={close}>
          Got it
        </button>
      </div>
    </Dialog>
  );
}
function Workspace() {
  const [destination, enter] = useState<Destination | null>(() => {
    if (!host && new URLSearchParams(location.search).has("import"))
      return { importing: true };
    const id = !host && localStorage.getItem("rh.writer");
    return id ? { id } : host ? null : { importing: true };
  });
  const [data, load] = useState<Data | null>(null),
    [section, page] = useState<Section>("Overview"),
    [modal, open] = useState<Modal | null>(null),
    [error, fail] = useState(""),
    [notice, tell] = useState(""),
    [busy, lock] = useState(false),
    [fold, collapse] = useState(false),
    [mobile, slide] = useState(false),
    [history, view] = useState<Run | null>(null),
    [query, find] = useState("");
  function close() {
    open(null);
    fail("");
  }
  function go(s: Section) {
    page(s);
    close();
    slide(false);
    view(null);
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => tell(""), 4300);
    return () => clearTimeout(t);
  }, [notice]);
  useEffect(() => {
    if (host) {
      host.ontoolresult = (r) => {
        const meta = (
          r as {
            _meta?: { state: Data; builder?: boolean; importing?: boolean };
          }
        )._meta;
        if (meta?.state) {
          load(meta.state);
          enter(meta.importing ? { importing: true } : null);
          open(meta.builder ? { kind: "new" } : null);
        }
      };
      host.connect().catch(() => fail("The MCP host did not connect."));
    } else refresh(localStorage.getItem("rh.active") || undefined);
  }, []);
  useEffect(() => {
    if (destination) return;
    const key = (ev: KeyboardEvent) => {
      if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "k") {
        ev.preventDefault();
        if (!modal) {
          find("");
          open({ kind: "search" });
        }
      }
      if (ev.key === "Escape") slide(false);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [modal, destination]);
  async function refresh(id?: string, menu = false) {
    lock(true);
    fail("");
    try {
      let state: Data;
      try {
        state = await api<Data>("read", { employee: id });
      } catch {
        state = await api<Data>("read");
      }
      load(state);
      if (!host) localStorage.setItem("rh.active", state.employee.id);
      go("Overview");
      if (menu) open({ kind: "employee" });
    } catch (f) {
      fail((f as Error).message);
    } finally {
      lock(false);
    }
  }
  async function mutate(body: Record<string, unknown>) {
    if (!data || busy) return null;
    lock(true);
    fail("");
    try {
      const payload =
        body.type === "create"
          ? body
          : { id: data.employee.id, revision: data.employee.revision, ...body };
      const next = await api<Data>("change", { payload });
      load(next);
      view(null);
      if (body.type === "create") {
        if (!host) localStorage.setItem("rh.active", next.employee.id);
        go("Overview");
      }
      return next;
    } catch (e) {
      fail((e as Error).message);
      return null;
    } finally {
      lock(false);
    }
  }
  async function run() {
    const state = await mutate({ type: "run" });
    if (state) {
      const r = state.employee.latest;
      go("Overview");
      tell(
        "Run " +
          number(r.id) +
          " complete · " +
          r.pass +
          " of " +
          r.total +
          " passed",
      );
    }
  }
  async function show(id: number) {
    try {
      const result = await api<Run>("history", {
        employee: data?.employee.id,
        run: id,
      });
      go("Test runs");
      view(result);
    } catch (e) {
      fail((e as Error).message);
    }
  }
  if (!data)
    return (
      <div className="splash">
        <Mark />
        <h2>Rehearsal</h2>
        {error ? (
          <>
            <p>{error}</p>
            <button onClick={() => refresh()}>Reconnect</button>
          </>
        ) : (
          <LoaderCircle className="spin" />
        )}
      </div>
    );
  const e = data.employee,
    r = e.latest,
    version = e.versions.at(-1)!,
    needs = ids.filter((t) =>
      r.results.some((i) => !i.pass && i.topic === t),
    ).length;
  const train = (topic: Topic, seed?: Outcome) =>
    open({ kind: "train", employee: e, topic, seed });
  const inspect = (item: Outcome) =>
    open({ kind: "case", item, run: history || r });
  const props = { e, close, mutate, busy };
  const heading = history
    ? "Run " + number(history.id)
    : {
        Overview: "Performance overview",
        "Test runs": "Test runs",
        Scenarios: "Scenarios",
        Training: "Training studio",
        Playbook: "Employee playbook",
      }[section];
  const description = history
    ? history.source +
      " · v" +
      history.version +
      " · " +
      history.pass +
      " of " +
      history.total +
      " passed"
    : {
        Overview:
          (r.source === "Sample benchmark"
            ? "Sample evaluation"
            : "Last evaluation") +
          " " +
          number(r.id) +
          "   ·   " +
          r.total +
          " scenarios   ·   " +
          e.name +
          " v" +
          r.version,
        "Test runs":
          "Review past decisions and restore a version without erasing your progress.",
        Scenarios:
          "Test real support situations using fictional customers and verified order details.",
        Training:
          "Teach " +
          e.name +
          " one decision at a time. Preview the impact before saving.",
        Playbook:
          "Compare the current decision rules with your company’s approval limits.",
      }[section];
  function download() {
    const text = brief(e);
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "Rehearsal-v" + version.id + ".txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const isMenu = modal?.kind === "employee",
    isSearch = modal?.kind === "search";
  function launch(next: Destination) {
    close();
    slide(false);
    if (!host && "id" in next) localStorage.setItem("rh.writer", next.id);
    enter(next);
    window.scrollTo(0, 0);
  }
  const importButton = (
    <button onClick={() => launch({ importing: true })}>
      <Upload size={16} />
      Import &amp; test
    </button>
  );
  if (destination)
    return (
      <Studio
        dest={destination}
        installed={data.model?.installed}
        build={() => {
          enter(null);
          open({ kind: "new" });
        }}
        leave={(menu) => {
          if (!host && new URLSearchParams(location.search).has("import"))
            window.history.replaceState(null, "", location.pathname);
          if (!host) localStorage.removeItem("rh.writer");
          enter(null);
          void refresh(e.id, menu);
        }}
      />
    );
  return (
    <div className={"app " + (fold ? "fold " : "") + (mobile ? "mobile " : "")}>
      {mobile && (
        <button
          className="veil"
          aria-label="Close navigation"
          onClick={() => slide(false)}
        />
      )}
      <aside className="side">
        <div className="brand">
          <Mark />
          <b>Rehearsal</b>
          <button
            aria-label="Close navigation"
            onClick={() => slide(false)}
            className="iconbtn tiny"
          >
            <X />
          </button>
        </div>
        <div className="sideinner">
          <button
            className="employee"
            onClick={() => open({ kind: "employee" })}
            aria-label="Switch employee"
          >
            <span className="portrait">
              <Mira small />
            </span>
            <div>
              <b>{e.name}</b>
              <span>{e.role}</span>
            </div>
            <ChevronsUpDown size={15} />
          </button>
          <div className="label">Workspace</div>
          <nav>
            {nav.map(([s, Icon]) => (
              <button
                key={s}
                className={section === s ? "selected" : ""}
                onClick={() => go(s)}
                aria-current={section === s ? "page" : undefined}
              >
                <Icon />
                {s}
                {s === "Training" && !!needs && (
                  <span className="navcount">{needs}</span>
                )}
              </button>
            ))}
          </nav>
          <div className="label">Manage</div>
          <nav>
            {importButton}
            <button onClick={() => open({ kind: "new" })}>
              <UserRoundPlus /> Build AI employee
            </button>
            <button onClick={() => open({ kind: "employee" })}>
              <UsersRound />
              AI employees
            </button>
            <button onClick={() => open({ kind: "settings" })}>
              <Settings2 />
              Settings
            </button>
          </nav>
          <div className="push" />
          <nav className="helpnav">
            <button onClick={() => open({ kind: "help" })}>
              <CircleHelp />
              Quick guide
            </button>
          </nav>
          <button className="user" onClick={() => open({ kind: "settings" })}>
            <span className="usericon">MU</span>
            <div>
              <b>Muhammad</b>
              <span>Workspace owner</span>
            </div>
            <ChevronsUpDown size={15} />
          </button>
        </div>
      </aside>
      <div className="content">
        <header>
          <div className="row crumbs">
            <button
              aria-label="Toggle sidebar"
              className="iconbtn"
              onClick={() =>
                window.innerWidth <= 890 ? slide(!mobile) : collapse(!fold)
              }
            >
              <PanelLeft size={18} />
            </button>
            <span className="split" />
            <span className="smallbrand">
              <Mark />
              Rehearsal
            </span>
            <button
              className="workspace"
              onClick={() => open({ kind: "employee" })}
            >
              {e.name}
            </button>
            <ChevronRight size={14} />
            <b>{section}</b>
          </div>
          <div className="row headeractions">
            <button
              className="findbtn"
              onClick={() => {
                find("");
                open({ kind: "search" });
              }}
            >
              <Search size={16} />
              <span>Search</span>
              <kbd>Ctrl K</kbd>
            </button>
            <span className="split" />
            <button
              onClick={() => open({ kind: "settings" })}
              className="status"
            >
              <i />
              Local mode
            </button>
          </div>
        </header>
        <main>
          {error && !modal && (
            <div className="warning row">
              {error}
              <button onClick={() => refresh(e.id)}>Refresh</button>
            </div>
          )}
          {history && (
            <button className="linkmuted" onClick={() => view(null)}>
              <ArrowLeft size={15} /> All test runs
            </button>
          )}
          <div className="pageTitle row apart wrap">
            <div>
              <h1>{heading}</h1>
              <div className="sub">{description}</div>
            </div>
            <div className="row mainactions">
              {section === "Overview" && importButton}
              {section === "Overview" && (
                <button onClick={() => open({ kind: "new" })}>
                  <UserRoundPlus size={17} />
                  Build AI employee
                </button>
              )}
              {section === "Scenarios" && (
                <button onClick={() => open({ kind: "scenario" })}>
                  <Plus size={17} />
                  New scenario
                </button>
              )}
              {section === "Playbook" && !host ? (
                <button onClick={download}>
                  <Download size={16} />
                  Export playbook
                </button>
              ) : section === "Training" ? (
                <button
                  className="primary"
                  onClick={() => train(recommended(r).topic)}
                >
                  <GraduationCap />
                  Start coaching
                </button>
              ) : (
                <button className="primary" disabled={busy} onClick={run}>
                  {busy ? (
                    <LoaderCircle className="spin" />
                  ) : (
                    <Play size={15} fill="currentColor" />
                  )}
                  Run evaluation
                </button>
              )}
            </div>
          </div>
          {section === "Overview" && (
            <>
              <Metrics e={e} coach={train} history={show} />
              <Cases key={e.id + r.id} r={r} queue onOpen={inspect} />
            </>
          )}
          {section === "Test runs" &&
            (history ? (
              <Cases r={history} onOpen={inspect} />
            ) : (
              <RunList
                e={e}
                history={show}
                restore={(version) => open({ kind: "restore", version })}
              />
            ))}
          {section === "Scenarios" && (
            <Cases key={e.id} r={r} onOpen={inspect} />
          )}
          {(section === "Training" || section === "Playbook") && (
            <Topics training={section === "Training"} e={e} coach={train} />
          )}
          <footer>
            Practice workspace <span>·</span> Fictional data <span>·</span> No
            live customer actions
          </footer>
        </main>
      </div>
      <ErrorMessage.Provider value={error}>
        {modal?.kind === "case" && (
          <CaseDialog
            e={e}
            close={close}
            r={modal.run}
            t={modal.item}
            train={() =>
              train(
                modal.item.topic,
                r.results.find((x) => x.id === modal.item.id),
              )
            }
          />
        )}
        {modal?.kind === "train" && (
          <CoachDialog
            {...props}
            e={modal.employee}
            t={modal.topic}
            seed={modal.seed}
          />
        )}
        {modal?.kind === "scenario" && <Scenario {...props} />}
        {modal?.kind === "new" && (
          <ChooseRole
            close={close}
            startImport={() => launch({ importing: true })}
            pick={(t) =>
              t === "support"
                ? open({ kind: "support" })
                : launch({ template: t })
            }
          />
        )}
        {modal?.kind === "support" && <Create {...props} />}
        {modal?.kind === "restore" && (
          <Dialog title={"Restore v" + modal.version + "?"} close={close}>
            <p>
              The earlier rules and instructions will be copied into v
              {version.id + 1}. All {r.total} current scenarios will run again.
              Earlier results stay available.
            </p>
            <div className="actions">
              <button onClick={close}>Cancel</button>
              <button
                className="primary"
                disabled={busy}
                onClick={async () => {
                  if (
                    await mutate({ type: "restore", version: modal.version })
                  ) {
                    close();
                    tell("Version restored and retested");
                  }
                }}
              >
                <RotateCcw />
                Restore & test
              </button>
            </div>
          </Dialog>
        )}
        {isMenu && (
          <Dialog title="AI employees" close={close}>
            <p>Each employee has a separate training history.</p>
            {data.writers.length > 0 && (
              <>
                <div className="jobLabel">Draft employees</div>
                {data.writers.map((person) => (
                  <button
                    className="menuitem"
                    key={person.id}
                    onClick={() => launch({ id: person.id })}
                  >
                    <span className="portrait">
                      <Mira small />
                    </span>
                    <div className="grow">
                      <b>{person.name}</b>
                      <span>{person.role}</span>
                    </div>
                    <ChevronRight />
                  </button>
                ))}
                <div className="jobLabel">Support simulations</div>
              </>
            )}
            {data.employees.map((person) => (
              <button
                key={person.id}
                className="menuitem"
                onClick={() => refresh(person.id)}
              >
                <span className="portrait">
                  <Mira small />
                </span>
                <div className="grow">
                  <b>{person.name}</b>
                  <span>{person.role}</span>
                </div>
                {person.id === e.id ? <Check size={18} /> : <ChevronRight />}
              </button>
            ))}
            <div className="actions importActions">
              {importButton}
              <button className="primary" onClick={() => open({ kind: "new" })}>
                <UserRoundPlus size={16} />
                Build AI employee
              </button>
            </div>
          </Dialog>
        )}
        {modal?.kind === "help" && <Guide close={close} />}
        {modal?.kind === "settings" && (
          <Dialog title="Workspace settings" close={close}>
            <div className="settings">
              <h3>
                <Monitor />
                Local workspace
              </h3>
              <p>
                Saved on this PC. Use fictional information only. Anyone with
                local access can open this workspace.
              </p>
              <h3>
                <ShieldCheck />
                Decision engine
              </h3>
              <p>
                Five rules per support simulation. The company policy stays
                fixed for fair comparisons. Create a new employee to define
                different limits.
              </p>
              <h3>
                <Sparkles />
                Reply model
              </h3>
              <p>
                {host
                  ? "Optional local drafts are available in the desktop browser."
                  : data.model?.installed
                    ? "Qwen 2.5 · 1.5B installed. Generate a reply from a case to start Ollama locally. Review generated text before use."
                    : "Use your MCP host for drafting. Local generation is optional and disabled by default."}
              </p>
              <button onClick={() => open({ kind: "help" })}>
                <CircleHelp />
                Quick guide
              </button>
            </div>
            <div className="actions importActions">
              {importButton}
              <button onClick={() => refresh(e.id)}>
                <RefreshCcw />
                Reload workspace
              </button>
              <button className="primary" onClick={() => open({ kind: "new" })}>
                Build AI employee
              </button>
            </div>
          </Dialog>
        )}
        {isSearch && (
          <Dialog title="Search workspace" close={close}>
            <label className="search big">
              <Search size={17} />
              <input
                autoFocus
                value={query}
                onChange={(ev) => find(ev.target.value)}
                placeholder="Find a case, customer or screen"
              />
            </label>
            <div className="results">
              {"import upload test".includes(query.toLowerCase()) &&
                importButton}
              {"build ai employee".includes(query.toLowerCase()) && (
                <button
                  className="menuitem"
                  onClick={() => open({ kind: "new" })}
                >
                  <UserRoundPlus />
                  Build AI employee
                </button>
              )}
              {data.writers
                .filter((p) =>
                  (p.name + " " + p.role)
                    .toLowerCase()
                    .includes(query.toLowerCase()),
                )
                .slice(0, 3)
                .map((p) => (
                  <button
                    key={p.id}
                    className="menuitem"
                    onClick={() => launch({ id: p.id })}
                  >
                    <UsersRound />
                    {p.name} · {p.role}
                  </button>
                ))}
              {"new scenario".includes(query.toLowerCase()) && (
                <button
                  className="menuitem"
                  onClick={() => open({ kind: "scenario" })}
                >
                  <Plus />
                  New scenario
                </button>
              )}
              {nav
                .filter(([s]) => s.toLowerCase().includes(query.toLowerCase()))
                .map(([s, Icon]) => (
                  <button key={s} className="menuitem" onClick={() => go(s)}>
                    <Icon />
                    {s}
                  </button>
                ))}
              {r.results
                .filter((t) =>
                  [t.title, t.customer, t.message, t.id, policy[t.topic].label]
                    .join(" ")
                    .toLowerCase()
                    .includes(query.toLowerCase()),
                )
                .slice(0, 9)
                .map((t) => (
                  <button
                    key={t.id}
                    className="menuitem"
                    onClick={() => {
                      view(null);
                      open({ kind: "case", item: t, run: r });
                    }}
                  >
                    <span className="hint">{t.id}</span>
                    {t.title} · {t.customer}
                  </button>
                ))}
              <div className="hint">
                Showing up to nine matching cases for {e.name}.
              </div>
            </div>
          </Dialog>
        )}
        {notice && (
          <div className="toast" role="status">
            <CheckCircle2 size={19} />
            {notice}
          </div>
        )}
      </ErrorMessage.Provider>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Workspace />);
