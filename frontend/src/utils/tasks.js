const DAY_MS = 24 * 60 * 60 * 1000;

export const isDone = (task) => ["completed", "done"].includes(task.status?.toLowerCase());

export function startOfDay(date = new Date()) {
  const day = new Date(date);
  day.setHours(0, 0, 0, 0);
  return day;
}

// Local date as YYYY-MM-DD, the format the API uses
export function toDateKey(date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((n) => String(n).padStart(2, "0"))
    .join("-");
}

// Whole days until the deadline, or null when there's no usable date
export function daysLeft(task) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(task.deadline ?? "");
  if (!match) return null;
  const due = new Date(+match[1], match[2] - 1, +match[3]);
  return Math.round((due - startOfDay()) / DAY_MS);
}

export function dueLabel(task) {
  const days = daysLeft(task);
  if (days === null) return task.deadline ? `Due ${task.deadline}` : null;
  if (days < -1) return `${-days} days overdue`;
  if (days === -1) return "1 day overdue";
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  const due = startOfDay();
  due.setDate(due.getDate() + days);
  if (days < 7) return `Due ${due.toLocaleDateString("en-US", { weekday: "long" })}`;
  return `Due ${due.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;
}

export function formatMinutes(minutes) {
  const total = Number(minutes) || 0;
  if (!total) return null;
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  return [hours && `${hours} h`, rest && `${rest} min`].filter(Boolean).join(" ");
}

export const LANES = [
  { id: "late", label: "Overdue", has: (d) => d < 0 },
  { id: "today", label: "Today", has: (d) => d === 0 },
  { id: "tomorrow", label: "Tomorrow", has: (d) => d === 1 },
  { id: "week", label: "This week", has: (d) => d > 1 && d < 7 },
  { id: "later", label: "Later", has: (d) => d >= 7 },
];

const PRIORITY_RANK = { high: 0, medium: 1, low: 2 };
const rank = (task) => PRIORITY_RANK[task.priority?.toLowerCase()] ?? 3;

export function byUrgency(a, b) {
  return (daysLeft(a) ?? 1e6) - (daysLeft(b) ?? 1e6) || rank(a) - rank(b);
}

export const errorText = (error, fallback) => error?.response?.data?.message ?? fallback;
