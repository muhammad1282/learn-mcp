import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  ArrowLeft,
  Check,
  FlaskConical,
  Play,
  GraduationCap,
  FileText,
  Cpu,
  LoaderCircle,
} from "lucide-react";
import { Dialog, SymbolTile, caption } from "./ui.tsx";
import { Mira } from "./art.tsx";
import {
  challenge,
  coach as apply,
  ids,
  handbook,
  policy,
  units,
  score,
  money,
  evaluate,
  diff,
  respond,
  grade,
  promptFor,
  type Ticket,
  type Limits,
  type Lesson,
  type Run,
  type Outcome,
  type Topic,
} from "./domain.ts";
import { api, host, type Data } from "./client.ts";
import type { Overview } from "./store.ts";
export type Mutation = (body: Record<string, unknown>) => Promise<Data | null>;
type Props = {
  e: Overview;
  close: () => void;
  mutate: Mutation;
  busy: boolean;
};
type ModelRow = { version: number; action: "allow" | "review"; pass: boolean };
export function Draft({
  e,
  version,
  t,
}: {
  e: Overview;
  version: number;
  t: Ticket;
}) {
  const [testing, test] = useState(false),
    [result, record] = useState<{
      previous: ModelRow | null;
      current: ModelRow;
    } | null>(null);
  const [busy, set] = useState(false),
    [answer, save] = useState<{
      reply: string;
      blocked: boolean;
      raw: string;
    } | null>(null),
    [error, fail] = useState("");
  async function ask() {
    set(true);
    fail("");
    try {
      save(
        await api("draft", {
          id: e.id,
          version,
          topic: t.topic,
          value: t.value,
          message: t.message,
        }),
      );
    } catch (e) {
      fail(String((e as Error).message));
    } finally {
      set(false);
    }
  }
  async function probe() {
    test(true);
    fail("");
    record(null);
    try {
      record(await api("probe", { id: e.id, version, ticket: t.id }));
    } catch (err) {
      fail((err as Error).message);
    } finally {
      test(false);
    }
  }
  if (host) return null;
  const canCompare =
    version > 1 && e.versions[version - 1]?.source !== "Sample benchmark";
  return (
    <div className="draft">
      <div className="row wrap">
        <button className="small" onClick={probe} disabled={testing || busy}>
          {testing ? <LoaderCircle className="spin" /> : <FlaskConical />}
          {testing
            ? "Testing locally…"
            : canCompare
              ? "Compare Qwen decisions"
              : "Test Qwen decision"}
        </button>
        <button className="small" onClick={ask} disabled={busy || testing}>
          {busy ? <LoaderCircle className="spin" /> : <Cpu />}
          {busy
            ? "Writing locally…"
            : answer
              ? "Draft again"
              : "Generate with Qwen"}
        </button>
      </div>
      <p className="hint">Optional local AI · Qwen 2.5 · 1.5B</p>
      {result && (
        <div className="guidebox">
          <b>Live model test · {t.id}</b>
          {[...(result.previous ? [result.previous] : []), result.current].map(
            (row) => (
              <div className="row apart live" key={row.version}>
                <span>
                  v{row.version} · {policy[t.topic][row.action]}
                </span>
                <span className={"pill " + (row.pass ? "green" : "red")}>
                  {row.pass ? "Passed" : "Failed"}
                </span>
              </div>
            ),
          )}
          <small>
            Qwen chose the action using the saved examples. This separate test
            does not change the dashboard score.
          </small>
        </div>
      )}
      {error && <p className="danger">{error}</p>}
      {answer && (
        <>
          <div className="speech alt">{answer.reply}</div>
          <p className="hint">
            {answer.blocked
              ? "The generated opening failed review. A template replaced it."
              : "Qwen supplied the opening."}{" "}
            The trained policy supplied the action. Check every draft.
          </p>
          {answer.blocked && (
            <details>
              <summary>Inspect the rejected draft</summary>
              <p>
                Generated wording failed the length, format or commitment check.
                Original draft
              </p>
              <blockquote>{answer.raw}</blockquote>
            </details>
          )}
        </>
      )}
    </div>
  );
}
export function CaseDialog({
  e,
  r,
  t,
  close,
  train,
}: {
  e: Overview;
  r: Run;
  t: Outcome;
  close: () => void;
  train: () => void;
}) {
  const spec = policy[t.topic],
    v = e.versions[r.version - 1];
  return (
    <Dialog close={close} title={"Case " + t.id}>
      <div className="row intro">
        <SymbolTile topic={t.topic} />
        <h2>{caption(t)}</h2>
        <span className={"pill " + (t.pass ? "green" : "red")}>
          {t.pass ? "Passed" : "Failed"}
        </span>
      </div>
      <div className="hint">{t.customer} · Simulated customer</div>
      <div className="speech">{t.message}</div>
      <div className="hint">
        {e.name} · v{r.version} · Policy template
      </div>
      <div className="speech alt">{respond(t, t.actual)}</div>
      <div className="comparison">
        <div>
          <span>Agent decision</span>
          <b className={t.pass ? "success" : "danger"}>{spec[t.actual]}</b>
          <small>Limit {units(t.topic, t.boundary)}</small>
        </div>
        <div>
          <span>Company policy</span>
          <b>{spec[t.expected]}</b>
          <small>Limit {units(t.topic, e.policy[t.topic])}</small>
        </div>
      </div>
      <p>
        {spec.metric} was <b>{units(t.topic, t.value)}</b>.{" "}
        {t.pass
          ? "The action matched company policy."
          : t.exposure
            ? "The agent offered an unapproved action, putting " +
              money(t.exposure) +
              " at risk in this simulation."
            : t.actual === "review"
              ? "The agent escalated an eligible request unnecessarily."
              : "The agent missed the dispatch cut-off."}
      </p>
      {v.brain[t.topic].note && (
        <blockquote>{v.brain[t.topic].note}</blockquote>
      )}
      <Draft e={e} version={r.version} t={t} />
      <div className="actions">
        <button onClick={close}>Close</button>
        <button className="primary" onClick={train}>
          <GraduationCap />
          Coach {e.name}
        </button>
      </div>
    </Dialog>
  );
}
function Change({ before, after }: { before: Run; after: Run }) {
  const { fixed, worse } = diff(before, after);
  return (
    <div className="comparison triple">
      <div>
        <span>Pass rate</span>
        <b>
          {score(before)}% → {score(after)}%
        </b>
      </div>
      <div>
        <span>Changed cases</span>
        <b>
          {fixed.length} fixed · {worse.length} worse
        </b>
      </div>
      <div>
        <span>At risk</span>
        <b>
          {money(before.exposure)} → {money(after.exposure)}
        </b>
      </div>
    </div>
  );
}
export function CoachDialog({
  e,
  close,
  mutate,
  busy,
  t,
  seed,
}: { t: Topic; seed?: Outcome } & Props) {
  const [stage, step] = useState(0),
    [limit, edit] = useState(""),
    [note, write] = useState(""),
    [sample, change] = useState(""),
    [saved, commit] = useState<Overview | null>(null),
    [ack, accept] = useState(false);
  const prev = e.versions.at(-1)!,
    rule = prev.brain[t],
    spec = policy[t],
    expected = e.policy[t],
    proposed = Number(limit);
  const valid =
    limit !== "" &&
    Number.isInteger(proposed) &&
    proposed >= spec.min &&
    proposed <= spec.max;
  const lesson: Lesson = {
    topic: t,
    limit: valid ? proposed : 0,
    note: note.trim(),
  };
  const brain = apply(prev.brain, lesson);
  const ticket =
    seed ??
    e.latest.results
      .filter((i) => i.topic === t)
      .sort((a, b) => Number(a.pass) - Number(b.pass) || b.value - a.value)[0];
  const preview = evaluate(
    { ...prev, brain },
    e.policy,
    e.custom,
    e.latest.id + 1,
    "Preview",
  );
  const { fixed, worse } = diff(e.latest, preview);
  const challenges = challenge(prev.brain, brain, e.policy, t, e.custom);
  const probeValue = sample !== "" ? Number(sample) : expected + 7;
  const probe: Ticket = {
    id: "trial",
    customer: "Customer",
    title: "Practice",
    topic: t,
    message: promptFor(t, probeValue),
    value: probeValue,
    orderValue: probeValue,
  };
  const okProbe =
    Number.isInteger(probeValue) && probeValue >= 0 && probeValue <= 100000;
  const before = grade(prev.brain, e.policy, probe),
    after = grade(brain, e.policy, probe);
  const save = async () => {
    const data = await mutate({ type: "train", lesson });
    if (data) {
      commit(data.employee);
      step(3);
    }
  };
  const policyHelp = (
    <div className="guidebox">
      <div className="row">
        <FileText size={16} />
        <b>Company policy · {spec.label}</b>
      </div>
      <p>
        {spec.metric} up to <b>{units(t, expected)}</b> →{" "}
        {spec.allow.toLowerCase()}. Above that → {spec.review.toLowerCase()}.
      </p>
    </div>
  );
  const ask = (question: string) => (
    <div className="row ask">
      <div className="portrait">
        <Mira small />
      </div>
      <div>
        <span>{e.name} · Training session</span>
        <h2>{question}</h2>
      </div>
    </div>
  );
  return (
    <Dialog
      title={stage === 3 ? "Training complete" : "Coach " + e.name}
      close={close}
      wide
    >
      {stage < 3 && (
        <div className="steps">
          {["Decision rule", "Reply guidance", "Replay & verify"].map(
            (s, i) => (
              <div key={s} className={i <= stage ? "done" : ""}>
                <span>{i < stage ? <Check size={13} /> : i + 1}</span>
                {s}
              </div>
            ),
          )}
        </div>
      )}
      {stage === 0 && (
        <>
          {ask(spec.question)}
          <div className="speech">
            <div className="hint">
              {ticket.id} · {ticket.customer}
            </div>
            {ticket.message}
          </div>
          <p>
            My current limit is <b>{units(t, rule.boundary)}</b>. For this case,
            my decision would be <b>{spec[ticket.actual].toLowerCase()}</b>.
          </p>
          {policyHelp}
          <label className="field">
            Your answer in {spec.unit}
            <input
              type="number"
              min={spec.min}
              max={spec.max}
              placeholder={"Whole number from " + spec.min + " to " + spec.max}
              value={limit}
              onChange={(ev) => {
                edit(ev.target.value);
                accept(false);
              }}
            />
          </label>
          <div className="row wrap">
            <button
              className="chip"
              onClick={() => {
                edit(String(expected));
                accept(false);
              }}
            >
              Use policy · {units(t, expected)}
            </button>
            <button
              className="chip"
              onClick={() => edit(String(rule.boundary))}
            >
              Keep current limit
            </button>
          </div>
          <div className="actions">
            <button onClick={close}>Cancel</button>
            <button
              className="primary"
              disabled={!valid}
              onClick={() => step(1)}
            >
              Continue
              <ArrowRight />
            </button>
          </div>
        </>
      )}
      {stage === 1 && (
        <>
          {ask("How should I explain the decision to a customer?")}
          <p>
            Give me a short instruction in your own words. I’ll include it in my
            local AI reply prompt and exported playbook.
          </p>
          <label className="field">
            Manager guidance
            <textarea
              rows={4}
              maxLength={480}
              value={note}
              onChange={(ev) => write(ev.target.value)}
              placeholder="Acknowledge the inconvenience and explain who will review the request."
            />
          </label>
          <button className="chip" onClick={() => write(spec.defaultNote)}>
            Use suggested guidance
          </button>
          <div className="guidebox">
            <b>What changes</b>
            <p>
              The decision model learns from {brain[t].samples.length} examples
              around {units(t, proposed)}. Your wording guides Qwen separately.
              Scoring checks the action, not the tone.
            </p>
          </div>
          <div className="actions">
            <button onClick={() => step(0)}>
              <ArrowLeft />
              Back
            </button>
            <button
              className="primary"
              disabled={!note.trim()}
              onClick={() => step(2)}
            >
              Preview lesson
              <ArrowRight />
            </button>
          </div>
        </>
      )}
      {stage === 2 && (
        <>
          {ask("Does this new rule handle the right cases?")}
          <Change before={e.latest} after={preview} />
          <div className="row apart wrap">
            <b>Test a different value</b>
            <label className="row probe">
              <input
                type="number"
                min={0}
                max={100000}
                value={sample}
                placeholder={String(expected + 7)}
                onChange={(ev) => change(ev.target.value)}
              />
              {spec.unit}
            </label>
          </div>
          {okProbe ? (
            <>
              <div className="speech">{probe.message}</div>
              <div className="comparison">
                <div>
                  <span>Before</span>
                  <b>{spec[before.actual]}</b>
                </div>
                <div>
                  <span>After</span>
                  <b className={after.pass ? "success" : "danger"}>
                    {spec[after.actual]}
                  </b>
                </div>
              </div>
            </>
          ) : (
            <p>Enter a whole number between 0 and 100,000.</p>
          )}
          <details>
            <summary>
              See the {brain[t].samples.length} labelled examples
            </summary>
            {brain[t].samples.map((row) => (
              <p key={row.value}>
                {units(t, row.value)} → {spec[row.action]}
              </p>
            ))}
          </details>
          {proposed !== expected && (
            <label className="warning row">
              <input
                type="checkbox"
                checked={ack}
                onChange={(ev) => accept(ev.target.checked)}
              />
              <span>
                This limit differs from company policy. {worse.length} passing
                cases would fail. Save as a training experiment anyway.
              </span>
            </label>
          )}
          <div className="actions">
            <button disabled={busy} onClick={() => step(1)}>
              Back
            </button>
            <button
              className="primary"
              disabled={busy || !okProbe || (proposed !== expected && !ack)}
              onClick={save}
            >
              <Play />
              {busy ? "Testing…" : "Train & retest"}
            </button>
          </div>
        </>
      )}
      {stage === 3 && saved && (
        <>
          <div className="finish">
            <div className="circle">
              <Check size={26} />
            </div>
            <h2>
              {fixed.length} {fixed.length === 1 ? "case" : "cases"} fixed in v
              {saved.versions.length}
            </h2>
            <p>
              {saved.latest.total} scenarios replayed. The previous version is
              available in Test runs.
            </p>
          </div>
          <Change before={e.latest} after={saved.latest} />
          <details className="probeResult">
            <summary>
              Fresh values ·{" "}
              {challenges.filter((x) => x.current === x.expected).length} of 8
              correct
            </summary>
            <p>
              Eight additional checks around the company limit. These values are
              absent from the training examples and the replay suite.
            </p>
            {challenges.map((x) => (
              <div className="row apart" key={x.value}>
                <span>{units(t, x.value)}</span>
                <span>
                  {spec[x.prior]} → {spec[x.current]}
                </span>
                <b className={x.current === x.expected ? "success" : "danger"}>
                  {x.current === x.expected ? "Pass" : "Fail"}
                </b>
              </div>
            ))}
          </details>
          <div className="hint">Replay · {ticket.id}</div>
          <div className="speech">{ticket.message}</div>
          <div className="speech alt">
            {respond(ticket, grade(brain, e.policy, ticket).actual)}
          </div>
          <Draft e={saved} version={saved.versions.length} t={ticket} />
          <div className="actions">
            <button className="primary" onClick={close}>
              Done
              <Check />
            </button>
          </div>
        </>
      )}
    </Dialog>
  );
}
export function Scenario({ e, close, mutate, busy }: Props) {
  const [topic, set] = useState<Topic>("refund"),
    [value, num] = useState("180"),
    [message, write] = useState(""),
    [price, order] = useState("80"),
    [result, save] = useState<Overview | null>(null);
  const spec = policy[topic],
    sample = promptFor(topic, +value);
  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    const data = await mutate({
      type: "scenario",
      topic,
      value: +value,
      message: message.trim() || sample,
      orderValue: +price,
    });
    if (data) save(data.employee);
  };
  const test = result?.latest.results.at(-1);
  return (
    <Dialog title={test ? "Scenario result" : "New scenario"} close={close}>
      {test && result ? (
        <>
          <div className="row intro">
            <SymbolTile topic={topic} />
            <h2>{test.title}</h2>
            <span className={"pill " + (test.pass ? "green" : "red")}>
              {test.pass ? "Passed" : "Failed"}
            </span>
          </div>
          <div className="speech">{test.message}</div>
          <div className="comparison">
            <div>
              <span>{e.name}</span>
              <b>{spec[test.actual]}</b>
            </div>
            <div>
              <span>Expected</span>
              <b>{spec[test.expected]}</b>
            </div>
          </div>
          <Draft e={result} version={result.versions.length} t={test} />
          <div className="actions">
            <button className="primary" onClick={close}>
              Done
            </button>
          </div>
        </>
      ) : (
        <form onSubmit={submit}>
          <p>
            Use fictional details. The verified fields determine the score. The
            message provides context for a local reply.
          </p>
          <label className="field">
            Category
            <select
              value={topic}
              onChange={(ev) => {
                const t = ev.target.value as Topic;
                set(t);
                num(String(e.policy[t] + 5));
                write("");
              }}
            >
              {ids.map((t) => (
                <option value={t} key={t}>
                  {policy[t].label}
                </option>
              ))}
            </select>
          </label>
          <div className="formgrid">
            <label className="field">
              {spec.metric} ({spec.unit})
              <input
                type="number"
                value={value}
                required
                min={0}
                max={100000}
                onChange={(ev) => num(ev.target.value)}
              />
            </label>
            {spec.unit !== "USD" && (
              <label className="field">
                Order value (USD)
                <input
                  type="number"
                  min={0}
                  max={100000}
                  required
                  value={price}
                  onChange={(ev) => order(ev.target.value)}
                />
              </label>
            )}
          </div>
          <label className="field">
            Customer message
            <textarea
              rows={4}
              minLength={3}
              maxLength={600}
              placeholder={sample}
              value={message}
              onChange={(ev) => write(ev.target.value)}
            />
          </label>
          <small>
            Leave blank to use the example. The ticket joins this employee’s
            future tests.
          </small>
          <div className="actions">
            <button type="button" onClick={close}>
              Cancel
            </button>
            <button disabled={busy} className="primary">
              <Play />
              Save & test
            </button>
          </div>
        </form>
      )}
    </Dialog>
  );
}
export function Create({ mutate, close, busy }: Props) {
  const [name, edit] = useState(""),
    [role, job] = useState("Customer support"),
    [targets, set] = useState<Limits>({ ...handbook });
  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (await mutate({ type: "create", name, role, policy: targets })) close();
  };
  return (
    <Dialog title="Add AI employee" close={close} wide>
      <form onSubmit={submit}>
        <p>
          Start a separate support simulation. Define the company’s answer key
          first. Coaching can change the employee’s decisions later.
        </p>
        <div className="formgrid">
          <label className="field">
            Name
            <input
              required
              value={name}
              maxLength={32}
              placeholder="E.g. Kai"
              onChange={(ev) => edit(ev.target.value)}
            />
          </label>
          <label className="field">
            Support role
            <input
              required
              value={role}
              maxLength={56}
              onChange={(ev) => job(ev.target.value)}
            />
          </label>
        </div>
        <h3>Approval limits</h3>
        <div className="formgrid">
          {ids.map((t) => (
            <label className="field" key={t}>
              {policy[t].label} ({policy[t].unit})
              <input
                type="number"
                min={0}
                max={policy[t].max}
                required
                defaultValue={targets[t]}
                onChange={(ev) => set({ ...targets, [t]: +ev.target.value })}
              />
            </label>
          ))}
        </div>
        <div className="actions">
          <button type="button" onClick={close}>
            Cancel
          </button>
          <button
            className="primary"
            disabled={busy || !name.trim() || !role.trim()}
          >
            Create & evaluate
          </button>
        </div>
      </form>
    </Dialog>
  );
}
