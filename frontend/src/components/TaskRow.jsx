import { RiCheckLine, RiPencilLine } from "react-icons/ri";
import { useTasks } from "../context/tasksContext";
import { daysLeft, dueLabel, formatMinutes, isDone } from "../utils/tasks";

export default function TaskRow({ task }) {
  const { toggleDone, editTask } = useTasks();
  const done = isDone(task);
  const due = dueLabel(task);
  const late = !done && (daysLeft(task) ?? 0) < 0;
  const time = formatMinutes(task.estimated_time);
  const priority = task.priority?.toLowerCase();
  const inProgress = ["in-progress", "in_progress", "active"].includes(task.status?.toLowerCase());

  return (
    <div className={`task ${done ? "done" : ""}`}>
      <button
        type="button"
        className="check"
        aria-pressed={done}
        aria-label={done ? `Reopen ${task.title}` : `Complete ${task.title}`}
        onClick={() => toggleDone(task)}
      >
        <i><RiCheckLine size={15} /></i>
      </button>
      <div className="task-main">
        <h3>{task.title}</h3>
        <div className="task-meta">
          {inProgress && <span>In progress</span>}
          {due && !done && <span className={late ? "late" : ""}>{due}</span>}
          {time && <span>{time}</span>}
        </div>
      </div>
      {priority && !done && <span className={`tag ${priority}`}>{priority[0].toUpperCase() + priority.slice(1)}</span>}
      <button type="button" className="icon-btn" onClick={() => editTask(task)} aria-label={`Edit ${task.title}`}>
        <RiPencilLine size={18} />
      </button>
    </div>
  );
}
