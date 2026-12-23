import { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { ProjectDesk } from "./rehearsal/src/ProjectDesk.tsx";
import { host } from "./rehearsal/src/client.ts";
type Team = {
  role: string;
  employees: {
    id: string;
    name: string;
    instructions: string;
    required: string;
    forbidden: string;
    lessons: string[];
  }[];
  issues?: string[];
};
function Workspace() {
  const [view, go] = useState("import"),
    [team, set] = useState<Team>({ role: "", employees: [] }),
    [id, choose] = useState(""),
    [message, tell] = useState(""),
    [busy, wait] = useState(false);
  const person = team.employees.find((e) => e.id === id) ?? team.employees[0];
  async function action(payload: Record<string, string>) {
    wait(true);
    tell("");
    try {
      const result = await host!.callServerTool({
        name: "workspace_action",
        arguments: { payload },
      });
      const data = result._meta?.data as Team | undefined;
      if (result.isError || !data) throw Error();
      set(data);
      if (payload.action === "create") {
        choose(
          data.employees.find((e) => e.name === payload.name.trim())?.id ?? "",
        );
        go("team");
        tell("Employee saved. Try a reply below.");
      }
      if (data.issues)
        tell(
          data.issues.join(" · ") ||
            "Phrase checks passed. Verify accuracy separately.",
        );
      if (payload.action === "teach")
        tell(
          "Lesson saved. Ask your assistant for a fresh draft and retest it.",
        );
    } catch {
      tell("Check your permissions, employee name and inputs, then try again.");
    } finally {
      wait(false);
    }
  }
  function open(v: string) {
    go(v);
    tell("");
    if (v !== "import") void action({ action: "list" });
  }
  useEffect(() => {
    host!.ontoolresult = (r) => {
      const v = (r.structuredContent as { screen?: string })?.screen;
      if (typeof v === "string") open(v);
    };
    host!.connect().catch(() => tell("Reconnect your MCP host."));
  }, []);
  return (
    <>
      <div className="bar">
        <strong>Rehearsal</strong>
        {[
          ["import", "Review files"],
          ["build", "Build"],
          ["team", "My team"],
        ].map(([key, label]) => (
          <button
            disabled={busy}
            key={key}
            aria-pressed={key === view}
            onClick={() => open(key)}
          >
            {label}
          </button>
        ))}
      </div>
      {view === "import" ? (
        <ProjectDesk build={() => open("build")} />
      ) : (
        <section className="work card">
          {view === "build" ? (
            <>
              <h1>Build an employee</h1>
              {team.role === "manager" ? (
                <form
                  className="work"
                  onSubmit={(e) => {
                    e.preventDefault();
                    void action({
                      action: "create",
                      ...Object.fromEntries(new FormData(e.currentTarget)),
                    } as Record<string, string>);
                  }}
                >
                  <label>
                    Name
                    <input
                      name="name"
                      maxLength={54}
                      required
                      placeholder="Lina"
                    />
                  </label>
                  <label>
                    Instructions
                    <textarea
                      rows={4}
                      name="instructions"
                      maxLength={1600}
                      required
                      placeholder="Ask for a time zone before promising a booking."
                    />
                  </label>
                  <label>
                    Required phrase
                    <input
                      name="required"
                      required
                      maxLength={100}
                      placeholder="time zone"
                    />
                  </label>
                  <label>
                    Forbidden phrase
                    <input
                      name="forbidden"
                      maxLength={100}
                      placeholder="confirmed"
                    />
                  </label>
                  <button disabled={busy}>Save employee</button>
                </form>
              ) : (
                <p>{busy ? "Loading…" : "A manager account is required."}</p>
              )}
            </>
          ) : (
            <>
              <h1>My team</h1>
              {person ? (
                <>
                  <select
                    aria-label="Employee"
                    value={person.id}
                    onChange={(e) => {
                      choose(e.target.value);
                      tell("");
                    }}
                  >
                    {team.employees.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.name}
                      </option>
                    ))}
                  </select>
                  <div key={person.id}>
                    <p>{person.instructions}</p>
                    <ol>
                      {person.lessons.map((rule, i) => (
                        <li key={i}>{rule}</li>
                      ))}
                    </ol>
                    <p>
                      Require “{person.required}”{" "}
                      {person.forbidden &&
                        " · Avoid “" + person.forbidden + "”"}
                    </p>
                    <form
                      className="work"
                      onSubmit={(e) => {
                        e.preventDefault();
                        void action({
                          action: "check",
                          id: person.id,
                          answer: String(
                            new FormData(e.currentTarget).get("answer"),
                          ),
                        });
                      }}
                    >
                      <label>
                        Actual reply
                        <textarea
                          required
                          name="answer"
                          maxLength={4000}
                          rows={3}
                          onChange={() => tell("")}
                        />
                      </label>
                      <button disabled={busy}>Check reply</button>
                    </form>
                    {team.role === "manager" && (
                      <form
                        className="work"
                        onSubmit={(e) => {
                          e.preventDefault();
                          const f = e.currentTarget;
                          void action({
                            action: "teach",
                            id: person.id,
                            guidance: String(new FormData(f).get("lesson")),
                          });
                        }}
                      >
                        <label>
                          What should {person.name} do next time?
                          <textarea required maxLength={600} name="lesson" />
                        </label>
                        <button disabled={busy}>Approve and save lesson</button>
                      </form>
                    )}
                  </div>
                </>
              ) : (
                <p>
                  {busy
                    ? "Loading…"
                    : "No employees yet. Ask a manager to create one."}
                </p>
              )}
            </>
          )}
        </section>
      )}
      <p role="status" style={{ textAlign: "center", padding: 12 }}>
        {message}
      </p>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<Workspace />);
