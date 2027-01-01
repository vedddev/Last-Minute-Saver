import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import taskService from "../services/taskService";
import TaskDialog from "../components/TaskDialog";
import { errorText, isDone } from "../utils/tasks";
import { TasksContext } from "./tasksContext";

// One shared task list, so every page and the reminders stay in step
export default function TasksProvider({ children }) {
  const [tasks, setTasks] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [toast, setToast] = useState(null);
  const [editing, setEditing] = useState(null); // null | "new" | task
  const timer = useRef(null);

  const notify = useCallback((message) => {
    clearTimeout(timer.current);
    setToast(message);
    timer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  const reload = useCallback(
    () =>
      taskService
        .getTasks()
        .then((res) => {
          setTasks(res.data);
          setStatus("ready");
        })
        .catch(() => setStatus("error")),
    []
  );

  useEffect(() => {
    reload();
    return () => clearTimeout(timer.current);
  }, [reload]);

  const toggleDone = useCallback(
    async (task) => {
      const before = task.status;
      const next = isDone(task) ? "pending" : "completed";
      const apply = (value) =>
        setTasks((list) => list.map((t) => (t.id === task.id ? { ...t, status: value } : t)));

      apply(next);
      try {
        await taskService.updateTask(task.id, { status: next });
        notify(next === "completed" ? "Task completed" : "Task reopened");
      } catch (error) {
        apply(before);
        notify(errorText(error, "Couldn't update the task. Try again."));
      }
    },
    [notify]
  );

  const save = async (form) => {
    if (editing === "new") await taskService.addTask(form);
    else await taskService.updateTask(editing.id, form);
    notify(editing === "new" ? "Task added" : "Changes saved");
    setEditing(null);
    await reload();
  };

  const remove = async () => {
    await taskService.deleteTask(editing.id);
    setTasks((list) => list.filter((t) => t.id !== editing.id));
    setEditing(null);
    notify("Task deleted");
  };

  const value = useMemo(
    () => ({ tasks, status, reload, notify, toggleDone, editTask: setEditing, addTask: () => setEditing("new") }),
    [tasks, status, reload, notify, toggleDone]
  );

  return (
    <TasksContext.Provider value={value}>
      {children}

      {editing && (
        <TaskDialog
          task={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSave={save}
          onDelete={remove}
        />
      )}

      <div role="status">
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast}
              className="toast"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
            >
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </TasksContext.Provider>
  );
}
