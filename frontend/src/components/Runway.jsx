import { Link } from "react-router-dom";
import { useTasks } from "../context/tasksContext";
import { LANES, byUrgency, daysLeft, dueLabel, formatMinutes, isDone } from "../utils/tasks";

const MAX_BLOCKS = 3;

// Blocks grow with the time a task needs, up to four hours
const blockHeight = (task) => 62 + (Math.min(Number(task.estimated_time) || 0, 240) / 240) * 76;

// Open tasks laid out by how long is left before each deadline
export default function Runway() {
  const { tasks, editTask } = useTasks();
  const dated = tasks.filter((t) => !isDone(t) && daysLeft(t) !== null).sort(byUrgency);

  return (
    <section className="runway" aria-label="Open tasks by deadline">
      <div className="lanes">
        {LANES.map((lane) => {
          const items = dated.filter((t) => lane.has(daysLeft(t)));
          const shown = items.slice(0, MAX_BLOCKS);
          const total = formatMinutes(items.reduce((sum, t) => sum + (Number(t.estimated_time) || 0), 0));

          return (
            <div key={lane.id} className={`lane ${lane.id}`}>
              <div className="lane-head">
                <h2>{lane.label}</h2>
                <p>{total ? `${total} of work` : items.length ? "No estimates yet" : "Clear"}</p>
              </div>
              <div className="lane-tasks">
                {items.length > MAX_BLOCKS && (
                  <Link className="lane-more" to="/tasks">{items.length - MAX_BLOCKS} more</Link>
                )}
                {shown.map((task) => (
                  <button key={task.id} type="button" className="block" style={{ minHeight: blockHeight(task) }} onClick={() => editTask(task)}>
                    <strong>{task.title}</strong>
                    <span>
                      {lane.id === "late" || lane.id === "week" || lane.id === "later"
                        ? dueLabel(task)
                        : formatMinutes(task.estimated_time) ?? "No estimate"}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
