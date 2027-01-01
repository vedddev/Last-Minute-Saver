import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { RiArrowLeftSLine, RiArrowRightSLine } from "react-icons/ri";
import aiService from "../services/aiService";
import { useTasks } from "../context/tasksContext";
import { errorText, formatMinutes, toDateKey } from "../utils/tasks";

const HOURS_PER_DAY = [8, 8, 8, 8, 8];
const END = 17;
const HOUR_PX = 76;

const toMinutes = (time) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

const formatTime = (time) =>
  new Date(2000, 0, 1, ...time.split(":").map(Number)).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

const formatHour = (hour) => new Date(2000, 0, 1, hour).toLocaleTimeString("en-US", { hour: "numeric" });

function weekOf(anchor) {
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(anchor);
    day.setDate(anchor.getDate() - anchor.getDay() + i);
    return day;
  });
}

function DayGrid({ items, isToday }) {
  // Today's plan begins at the current time, so skip the empty hours before it
  const first = Math.floor(toMinutes(items[0].start) / 60);
  const now = new Date();
  const nowTop = ((now.getHours() - first) * 60 + now.getMinutes()) * (HOUR_PX / 60);
  const showNow = isToday && now.getHours() >= first && now.getHours() < END;

  return (
    <div className="hours" style={{ marginTop: 10 }}>
      {Array.from({ length: END - first + 1 }, (_, i) => (
        <div key={i} className="hour" style={{ height: i === END - first ? 0 : HOUR_PX }}>
          <span>{formatHour(first + i)}</span>
        </div>
      ))}
      {items.map((item, i) => {
        const minutes = toMinutes(item.end) - toMinutes(item.start);
        return (
          <div
            key={i}
            className={`slot ${item.priority?.toLowerCase() ?? ""} ${minutes < 40 ? "short" : ""}`}
            style={{
              top: (toMinutes(item.start) - first * 60) * (HOUR_PX / 60),
              height: Math.max(minutes * (HOUR_PX / 60), 20),
              fontSize: minutes < 20 ? 12 : undefined,
            }}
            title={item.title}
          >
            <strong>{item.title}</strong>
            <span style={{ whiteSpace: "nowrap" }}>{formatTime(item.start)} to {formatTime(item.end)}{item.late && ", after its deadline"}</span>
          </div>
        );
      })}
      {showNow && <div className="now" style={{ top: nowTop }} aria-hidden="true" />}
    </div>
  );
}

export default function Schedule() {
  const { tasks, editTask } = useTasks();
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState(null);
  const [anchor, setAnchor] = useState(() => new Date());
  const [selected, setSelected] = useState(() => new Date());

  const load = useCallback(
    () =>
      aiService
        .schedule({ available_hours: HOURS_PER_DAY })
        .then((res) => {
          setPlan(res.data.schedule);
          setError(null);
        })
        .catch((e) => setError(errorText(e, "Your schedule couldn't be built."))),
    []
  );

  // Rebuild whenever a task is added, edited or completed
  useEffect(() => { load(); }, [load, tasks]);

  const todayKey = toDateKey(new Date());
  const selectedKey = toDateKey(selected);
  const timeline = plan?.timeline ?? [];
  const items = timeline.filter((i) => i.date === selectedKey);
  const unscheduled = plan?.unscheduled ?? [];
  const nextDate = timeline.find((i) => i.date > selectedKey)?.date;
  const nextDay = nextDate && new Date(`${nextDate}T00:00`);
  const days = weekOf(anchor);
  const shift = (weeks) => {
    const next = new Date(anchor);
    next.setDate(next.getDate() + weeks * 7);
    setAnchor(next);
  };

  return (
    <main className="page">
      <div className="page-head">
        <div>
          <h1>Schedule</h1>
          <p>Athena fits your open tasks into the next five days, 9 AM to 5 PM, earliest deadline first.</p>
        </div>
      </div>

      <div className="week-strip">
        <button type="button" className="icon-btn" aria-label="Previous week" onClick={() => shift(-1)}><RiArrowLeftSLine size={24} /></button>
        <div className="week-days">
          {days.map((day) => {
            const key = toDateKey(day);
            const count = timeline.filter((i) => i.date === key).length;
            return (
              <button
                key={key}
                type="button"
                className={`day ${key === todayKey ? "today" : ""}`}
                aria-pressed={key === selectedKey}
                aria-label={`${day.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}, ${count} tasks`}
                onClick={() => setSelected(day)}
              >
                <span>{day.toLocaleDateString("en-US", { weekday: "short" })}</span>
                <strong>{day.getDate()}</strong>
                <small>{count > 0 && <>{count}<b> task{count === 1 ? "" : "s"}</b></>}</small>
              </button>
            );
          })}
        </div>
        <button type="button" className="icon-btn" aria-label="Next week" onClick={() => shift(1)}><RiArrowRightSLine size={24} /></button>
      </div>

      {error && (
        <p className="notice" role="alert" style={{ marginBottom: 20 }}>
          {error}
          <button type="button" className="text-btn" onClick={load}>Try again</button>
        </p>
      )}

      <div className="sched">
        <section className="panel">
          <div className="panel-head">
            <h2>{selected.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</h2>
          </div>
          {!plan && !error && <div className="skeleton" style={{ height: 420 }} />}
          {plan && items.length > 0 && <DayGrid items={items} isToday={selectedKey === todayKey} />}
          {plan && items.length === 0 && (
            <div className="empty">
              <p>
                {timeline.length
                  ? "Nothing is planned for this day. Days with tasks show a count above."
                  : "Nothing to schedule. Add a task with a time estimate and it will appear here."}
              </p>
              {nextDay && (
                <button type="button" className="btn" onClick={() => { setSelected(nextDay); setAnchor(nextDay); }}>
                  Go to {nextDay.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
                </button>
              )}
              {!timeline.length && <Link to="/planner" className="btn">Open planner</Link>}
            </div>
          )}
        </section>

        {unscheduled.length > 0 && (
          <section className="panel">
            <h2>Not scheduled</h2>
            <ul className="left-out" style={{ marginTop: 6 }}>
              {unscheduled.map((item, i) => {
                const task = tasks.find((t) => t.title === item.title);
                return (
                  <li key={i}>
                    <h3 className="break">{item.title}</h3>
                    <p className="muted">
                      {item.estimated_time ? `Needs ${formatMinutes(item.estimated_time)}, which doesn't fit in the next five days.` : "Needs a time estimate."}
                    </p>
                    {task && (
                      <button type="button" className="text-btn" onClick={() => editTask(task)}>
                        {item.estimated_time ? "Edit task" : "Add estimate"}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>
    </main>
  );
}
