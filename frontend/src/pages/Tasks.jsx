import { useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { RiAddLine, RiSearchLine } from "react-icons/ri";
import TaskRow from "../components/TaskRow";
import { useTasks } from "../context/tasksContext";
import { LANES, byUrgency, daysLeft, formatMinutes, isDone } from "../utils/tasks";

const FILTERS = {
  Open: (t) => !isDone(t),
  "In progress": (t) => ["in-progress", "in_progress", "active"].includes(t.status?.toLowerCase()),
  "High priority": (t) => !isDone(t) && t.priority?.toLowerCase() === "high",
  Completed: isDone,
  All: () => true,
};

const GROUPS = [
  ...LANES.map(({ id, label, has }) => ({ id, label, has: (t) => !isDone(t) && daysLeft(t) !== null && has(daysLeft(t)) })),
  { id: "undated", label: "No deadline", has: (t) => !isDone(t) && daysLeft(t) === null },
  { id: "completed", label: "Completed", has: isDone },
];

export default function Tasks() {
  const { tasks, status, reload, addTask } = useTasks();
  const [params] = useSearchParams();
  const { key: visitKey } = useLocation();
  const query = params.get("q") ?? "";
  const [search, setSearch] = useState(query);
  const [filter, setFilter] = useState(query ? "All" : "Open");
  const [lastVisit, setLastVisit] = useState(visitKey);

  // Apply each new search from the top bar, even when already on this page
  if (visitKey !== lastVisit) {
    setLastVisit(visitKey);
    setSearch(query);
    setFilter(query ? "All" : "Open");
  }

  const term = search.trim().toLowerCase();
  const visible = tasks
    .filter(FILTERS[filter])
    .filter((t) => !term || t.title.toLowerCase().includes(term))
    .sort(byUrgency);
  const groups = GROUPS.map((g) => ({ ...g, items: visible.filter(g.has) })).filter((g) => g.items.length);

  return (
    <main className="page">
      <div className="page-head">
        <h1>Tasks</h1>
        <button type="button" className="btn btn-primary" onClick={addTask}><RiAddLine size={19} />Add task</button>
      </div>

      <div className="toolbar">
        <div className="segments" role="group" aria-label="Show">
          {Object.keys(FILTERS).map((name) => (
            <button key={name} type="button" aria-pressed={filter === name} onClick={() => setFilter(name)}>{name}</button>
          ))}
        </div>
        <label className="search">
          <RiSearchLine size={17} />
          <input type="search" aria-label="Search by title" placeholder="Search by title" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
      </div>

      {status === "loading" && <div className="skeleton" style={{ height: 300, borderRadius: 24 }} />}
      {status === "error" && (
        <p className="notice" role="alert">
          Your tasks couldn't be loaded.
          <button type="button" className="text-btn" onClick={reload}>Try again</button>
        </p>
      )}

      {status === "ready" && groups.length === 0 && (
        <section className="panel empty">
          {tasks.length === 0 ? (
            <>
              <h2>No tasks yet</h2>
              <p>Add one with a deadline and it will appear here in order of urgency.</p>
            </>
          ) : (
            <>
              <h2>No matching tasks</h2>
              <p>{term ? `Nothing in “${filter}” matches “${search.trim()}”.` : `There's nothing under “${filter}” right now.`}</p>
              <button type="button" className="btn" onClick={() => { setSearch(""); setFilter("All"); }}>Show all tasks</button>
            </>
          )}
        </section>
      )}

      <div className="groups">
        {groups.map((group) => {
          const time = group.id !== "completed" && formatMinutes(group.items.reduce((s, t) => s + (Number(t.estimated_time) || 0), 0));
          return (
            <section key={group.id} className={`group ${group.id}`}>
              <div className="group-head">
                <h2>{group.label}</h2>
                <p>{group.items.length} task{group.items.length === 1 ? "" : "s"}{time && `, ${time}`}</p>
              </div>
              <ul className="rows">
                <AnimatePresence initial={false}>
                  {group.items.map((task) => (
                    <motion.li key={task.id} layout="position" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.22 }}>
                      <TaskRow task={task} />
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            </section>
          );
        })}
      </div>
    </main>
  );
}
