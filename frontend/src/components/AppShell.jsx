import { Suspense, useEffect, useRef, useState } from "react";
import { NavLink, Outlet, Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  RiBarChartLine, RiCalendarLine, RiHome5Line, RiLogoutBoxRLine, RiMoonLine,
  RiNotification3Line, RiSearchLine, RiSettings4Line, RiSparkling2Line, RiSunLine, RiTaskLine,
} from "react-icons/ri";
import { useAuth } from "../context/AuthContext";
import { useTasks } from "../context/tasksContext";
import TasksProvider from "../context/TasksProvider";
import { byUrgency, daysLeft, dueLabel, isDone } from "../utils/tasks";
import { currentTheme, setTheme } from "../utils/theme";
import Logo from "./Logo";

const LINKS = [
  { to: "/dashboard", label: "Today", icon: RiHome5Line },
  { to: "/tasks", label: "Tasks", icon: RiTaskLine },
  { to: "/planner", label: "Planner", icon: RiSparkling2Line },
  { to: "/schedule", label: "Schedule", icon: RiCalendarLine },
  { to: "/analytics", label: "Analytics", icon: RiBarChartLine },
];

// Button with a panel that closes on Escape, outside click or selection
function Popover({ label, trigger, className, children }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="pop-wrap" ref={ref}>
      <button type="button" className={className} aria-label={label} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {trigger}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="pop"
            initial={{ opacity: 0, scale: 0.95, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            {children(() => setOpen(false))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Reminders() {
  const { tasks, editTask } = useTasks();
  const due = tasks.filter((t) => !isDone(t) && (daysLeft(t) ?? 99) <= 1).sort(byUrgency);

  return (
    <Popover
      className="icon-btn"
      label={due.length ? `Reminders, ${due.length} due soon` : "Reminders"}
      trigger={
        <>
          <RiNotification3Line size={19} />
          {due.length > 0 && <span className="badge">{due.length}</span>}
        </>
      }
    >
      {(close) => (
        <>
          <h2>Due soon</h2>
          {due.length === 0 && <p className="muted" style={{ padding: "4px 12px 12px" }}>Nothing is due by tomorrow.</p>}
          <div className="pop-list">
            {due.map((task) => (
              <button key={task.id} type="button" className="pop-item" onClick={() => { close(); editTask(task); }}>
                <span className="break">
                  {task.title}
                  <small className={daysLeft(task) < 0 ? "late" : ""}>{dueLabel(task)}</small>
                </span>
              </button>
            ))}
          </div>
        </>
      )}
    </Popover>
  );
}

function AccountMenu() {
  const { user, logout } = useAuth();
  const [theme, setLocalTheme] = useState(currentTheme);
  const next = theme === "dark" ? "light" : "dark";

  return (
    <Popover className="avatar" label="Account menu" trigger={(user?.name ?? "?").trim().charAt(0).toUpperCase()}>
      {(close) => (
        <>
          <div className="pop-who break">
            <strong>{user?.name}</strong>
            <span className="muted">{user?.email}</span>
          </div>
          <Link to="/settings" className="pop-item" onClick={close}><RiSettings4Line size={18} />Settings</Link>
          <button type="button" className="pop-item" onClick={() => { setTheme(next); setLocalTheme(next); }}>
            {next === "dark" ? <RiMoonLine size={18} /> : <RiSunLine size={18} />}
            Use {next} theme
          </button>
          <button type="button" className="pop-item" onClick={logout}><RiLogoutBoxRLine size={18} />Log out</button>
        </>
      )}
    </Popover>
  );
}

function Search() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  return (
    <form
      className="search"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        if (query.trim()) navigate(`/tasks?q=${encodeURIComponent(query.trim())}`);
      }}
    >
      <RiSearchLine size={17} />
      <input type="search" placeholder="Search tasks" aria-label="Search tasks" value={query} onChange={(e) => setQuery(e.target.value)} />
    </form>
  );
}

export default function AppShell() {
  return (
    <TasksProvider>
      <header className="topbar">
        <Link to="/dashboard" className="brand"><Logo />Athena</Link>
        <nav className="nav" aria-label="Main">
          {LINKS.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to}>
              {({ isActive }) => (
                <>
                  {isActive && <motion.i layoutId="nav-pill" className="nav-pill" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                  <Icon size={20} />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="top-actions">
          <Search />
          <Reminders />
          <AccountMenu />
        </div>
      </header>
      <Suspense fallback={<main className="page" aria-busy="true" />}>
        <Outlet />
      </Suspense>
    </TasksProvider>
  );
}
