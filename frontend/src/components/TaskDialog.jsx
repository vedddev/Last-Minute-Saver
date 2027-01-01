import { useState } from "react";
import Dialog from "./Dialog";
import { errorText } from "../utils/tasks";

const toForm = (task) => ({
  title: task?.title ?? "",
  priority: task?.priority?.toLowerCase() ?? "medium",
  status: task?.status?.toLowerCase() ?? "pending",
  deadline: task?.deadline ?? "",
  estimated_time: task?.estimated_time ?? "",
  description: task?.description ?? "",
});

const isDateOnly = (value) => !value || /^\d{4}-\d{2}-\d{2}$/.test(value);

export default function TaskDialog({ task, onClose, onSave, onDelete }) {
  const [form, setForm] = useState(() => toForm(task));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [confirming, setConfirming] = useState(false);

  const bind = (name) => ({
    value: form[name],
    onChange: (e) => setForm((f) => ({ ...f, [name]: e.target.value })),
  });

  const run = async (action, fallback) => {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(errorText(e, fallback));
      setBusy(false);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    run(() => onSave(form), "Couldn't save the task. Try again.");
  };

  if (confirming) {
    return (
      <Dialog title="Delete this task?" onClose={onClose}>
        <p className="muted break">“{task.title}” will be removed for good.</p>
        {error && <p className="notice" role="alert">{error}</p>}
        <footer style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 22 }}>
          <button type="button" className="btn" onClick={() => setConfirming(false)}>Keep task</button>
          <button type="button" className="btn btn-danger" disabled={busy} onClick={() => run(onDelete, "Couldn't delete the task. Try again.")}>
            Delete task
          </button>
        </footer>
      </Dialog>
    );
  }

  return (
    <Dialog title={task ? "Edit task" : "Add task"} onClose={onClose}>
      <form onSubmit={submit}>
        <label className="field">
          <span>What needs doing?</span>
          <input className="input" required maxLength={200} {...bind("title")} />
        </label>
        <div className="field-pair">
          <label className="field">
            <span>Deadline</span>
            {/* The planner can save a time or plain text, which a date input can't show */}
            <input className="input" type={isDateOnly(form.deadline) ? "date" : "text"} {...bind("deadline")} />
          </label>
          <label className="field">
            <span>Minutes needed</span>
            <input className="input" type="number" min="1" step="1" inputMode="numeric" placeholder="e.g. 90" {...bind("estimated_time")} />
          </label>
        </div>
        <div className="field-pair">
          <label className="field">
            <span>Priority</span>
            <select className="input" {...bind("priority")}>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </label>
          <label className="field">
            <span>Status</span>
            <select className="input" {...bind("status")}>
              <option value="pending">Pending</option>
              <option value="in-progress">In progress</option>
              <option value="completed">Completed</option>
            </select>
          </label>
        </div>
        <label className="field">
          <span>Notes</span>
          <textarea className="input" rows={3} {...bind("description")} />
        </label>
        {error && <p className="notice" role="alert">{error}</p>}
        <footer>
          {task && (
            <button type="button" className="btn btn-danger" style={{ marginRight: "auto" }} onClick={() => setConfirming(true)}>
              Delete
            </button>
          )}
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={busy || !form.title.trim()}>
            {task ? "Save changes" : "Add task"}
          </button>
        </footer>
      </form>
    </Dialog>
  );
}
