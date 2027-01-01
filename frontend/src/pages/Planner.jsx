import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import aiService from "../services/aiService";
import { useTasks } from "../context/tasksContext";
import { dueLabel, errorText, formatMinutes } from "../utils/tasks";

const EXAMPLES = [
  "Submit my AI assignment by tomorrow evening, about 3 hours",
  "Interview on Friday: revise DSA, update my resume, one mock interview",
  "Project demo in 5 days. Split it into daily steps",
];

const asLines = (tasks) =>
  tasks
    .map((t) => [t.title, t.description, dueLabel(t), formatMinutes(t.estimated_time)].filter(Boolean).join("\n  "))
    .map((text) => `- ${text}`)
    .join("\n");

export default function Planner() {
  const { reload, notify } = useTasks();
  const [prompt, setPrompt] = useState("");
  const [plan, setPlan] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);

  const generate = async () => {
    if (!prompt.trim() || busy) return;
    setBusy(true);
    setError(null);
    setPlan(null);
    try {
      const res = await aiService.planner(prompt.trim());
      setPlan(res.data.tasks);
      setPrompt("");
      reload();
    } catch (e) {
      setError(errorText(e, "Athena couldn't make a plan. Your text is still here, so try again."));
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(asLines(plan));
      notify("Plan copied");
    } catch {
      notify("Your browser blocked copying. Use Download instead.");
    }
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([asLines(plan)], { type: "text/plain" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "athena-plan.txt";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="page planner">
      <div className="page-head">
        <div>
          <h1>What's on your plate?</h1>
          <p>Write it the way you'd say it. Athena turns it into tasks with deadlines and time estimates, and adds them to your list.</p>
        </div>
      </div>

      <form className="composer" onSubmit={(e) => { e.preventDefault(); generate(); }}>
        <div className="composer-in">
          <textarea
            ref={inputRef}
            aria-label="What you need to get done"
            placeholder="Tomorrow: finish the AI assignment and prepare for my interview…"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); generate(); }
            }}
          />
          <div className="composer-foot">
            <span className="muted">Ctrl or ⌘ + Enter to plan</span>
            <button className="btn btn-primary" disabled={!prompt.trim() || busy}>{busy ? "Planning…" : "Make a plan"}</button>
          </div>
        </div>
      </form>

      {!plan && !busy && (
        <div className="examples" role="group" aria-label="Examples">
          {EXAMPLES.map((text) => (
            <button key={text} type="button" className="chip" onClick={() => { setPrompt(text); inputRef.current?.focus(); }}>{text}</button>
          ))}
        </div>
      )}

      <div aria-live="polite" className="plan-out">
        {error && <p className="notice">{error}</p>}
        {busy && (
          <div className="panel" aria-label="Athena is planning" style={{ display: "grid", gap: 14 }}>
            {[70, 90, 55].map((width) => <div key={width} className="skeleton" style={{ height: 24, width: `${width}%` }} />)}
          </div>
        )}
        {plan && (
          <section className="panel">
            <div className="panel-head">
              <h2>{plan.length === 1 ? "1 task added" : `${plan.length} tasks added`}</h2>
              <Link to="/tasks" className="text-btn">View in tasks</Link>
            </div>
            <ul className="rows">
              {plan.map((task, i) => (
                <li key={i} className="task">
                  <div className="task-main">
                    <h3>{task.title}</h3>
                    {task.description && <p className="desc break">{task.description}</p>}
                    <div className="task-meta">
                      {dueLabel(task) && <span>{dueLabel(task)}</span>}
                      {formatMinutes(task.estimated_time) && <span>{formatMinutes(task.estimated_time)}</span>}
                      {task.category && <span>{task.category}</span>}
                    </div>
                  </div>
                  {task.priority && <span className={`tag ${task.priority.toLowerCase()}`}>{task.priority}</span>}
                </li>
              ))}
            </ul>
            <div className="plan-tools">
              <button type="button" className="btn" onClick={copy}>Copy</button>
              <button type="button" className="btn" onClick={download}>Download</button>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
