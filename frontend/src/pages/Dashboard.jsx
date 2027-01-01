import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { RiAddLine } from "react-icons/ri";
import aiService from "../services/aiService";
import ChatPanel from "../components/ChatPanel";
import Runway from "../components/Runway";
import TaskRow from "../components/TaskRow";
import { useAuth } from "../context/AuthContext";
import { useTasks } from "../context/tasksContext";
import { byUrgency, daysLeft, isDone } from "../utils/tasks";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  return hour < 17 ? "Good afternoon" : "Good evening";
}

function summary(open) {
  if (!open.length) return "Nothing is waiting on you.";
  const late = open.filter((t) => (daysLeft(t) ?? 0) < 0).length;
  const today = open.filter((t) => daysLeft(t) === 0).length;
  const parts = [late && `${late} overdue`, today && `${today} due today`].filter(Boolean);
  const count = `${open.length} open task${open.length === 1 ? "" : "s"}`;
  return parts.length ? `${count}, ${parts.join(" and ")}.` : `${count}, none due today.`;
}

// The AI decides the wording, so only trust text
const asText = (value) => (typeof value === "string" && value.trim() ? value : null);

// undefined while loading, null if it couldn't be loaded
function useLoad(load) {
  const [data, setData] = useState(undefined);
  useEffect(() => {
    let active = true;
    load().then((d) => active && setData(d ?? null)).catch(() => active && setData(null));
    return () => { active = false; };
  }, [load]);
  return data;
}

const loadDashboard = () => aiService.getDashboard().then((r) => r.data.dashboard);
const loadCoach = () => aiService.getCoach().then((r) => r.data.coach);
const loadAnalysis = () => aiService.analyze().then((r) => r.data.analysis);
const loadPriorities = () => aiService.getPriorities().then((r) => r.data.priorities);

function Focus() {
  const dashboard = useLoad(loadDashboard);
  const coach = useLoad(loadCoach);

  if (dashboard === undefined || coach === undefined) {
    return (
      <section className="panel focus" aria-busy="true" aria-label="Loading Athena's advice">
        <div className="skeleton" style={{ height: 30, width: "60%" }} />
        <div className="skeleton" style={{ height: 18 }} />
        <div className="skeleton" style={{ height: 18, width: "80%" }} />
      </section>
    );
  }

  const focus = asText(dashboard?.today_focus) ?? asText(coach?.today_focus);
  const advice = [asText(coach?.message), asText(coach?.motivation)].filter(Boolean);

  if (!focus && !advice.length) {
    return (
      <section className="panel empty">
        <h2>Athena's advice isn't available</h2>
        <p>Your tasks are safe. Reload the page to ask again.</p>
      </section>
    );
  }

  return (
    <section className="panel focus">
      <h2>{focus ? `Focus on: ${focus}` : "Athena's advice"}</h2>
      {advice.map((text) => <p key={text}>{text}</p>)}
    </section>
  );
}

function NextUp({ open }) {
  const priorities = useLoad(loadPriorities);
  const scores = new Map((priorities ?? []).map((p) => [p.title, p.score]));
  const next = [...open]
    .sort((a, b) => (scores.get(b.title) ?? 0) - (scores.get(a.title) ?? 0) || byUrgency(a, b))
    .slice(0, 5);

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Do these next</h2>
        <Link to="/tasks" className="text-btn">All tasks</Link>
      </div>
      <ul className="rows">
        <AnimatePresence initial={false}>
          {next.map((task) => (
            <motion.li key={task.id} layout exit={{ opacity: 0, x: 24 }} transition={{ duration: 0.25 }}>
              <TaskRow task={task} />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </section>
  );
}

function Figures({ tasks, open }) {
  const analysis = useLoad(loadAnalysis);
  const figures = [
    ["Open", open.length],
    ["Completed", tasks.length - open.length],
    ["Day streak", analysis?.streak ?? "–"],
  ];

  return (
    <section className="panel">
      <div className="figures">
        {figures.map(([label, value]) => (
          <div key={label} className="figure"><strong>{value}</strong><span>{label}</span></div>
        ))}
      </div>
    </section>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { tasks, status, reload, addTask } = useTasks();
  const open = tasks.filter((t) => !isDone(t));
  const undated = open.filter((t) => daysLeft(t) === null).length;
  const firstName = user?.name?.trim().split(/\s+/)[0];

  return (
    <main className="page">
      <div className="page-head">
        <div>
          <h1 className="break">{greeting()}{firstName && `, ${firstName}`}</h1>
          {status === "ready" && (
            <p>
              {summary(open)}
              {undated > 0 && ` ${undated} ${undated === 1 ? "has" : "have"} no deadline.`}
            </p>
          )}
        </div>
        <button type="button" className="btn btn-primary" onClick={addTask}><RiAddLine size={19} />Add task</button>
      </div>

      {status === "error" && (
        <p className="notice" role="alert" style={{ marginBottom: 20 }}>
          Your tasks couldn't be loaded.
          <button type="button" className="text-btn" onClick={reload}>Try again</button>
        </p>
      )}
      {status === "loading" && <div className="skeleton" style={{ height: 270, borderRadius: 30, marginBottom: 20 }} />}
      {status === "ready" && open.length > 0 && <Runway />}

      <div className="dash">
        <div className="dash-col">
          {status === "ready" && open.length === 0 ? (
            <section className="panel empty">
              <h2>{tasks.length ? "All caught up" : "Add your first task"}</h2>
              <p>Type what's on your plate and Athena will split it into tasks with deadlines.</p>
              <Link to="/planner" className="btn btn-primary">Open planner</Link>
            </section>
          ) : (
            <>
              <Focus />
              {open.length > 0 && <NextUp open={open} />}
            </>
          )}
        </div>
        <div className="dash-col">
          <ChatPanel />
          <Figures tasks={tasks} open={open} />
        </div>
      </div>
    </main>
  );
}
