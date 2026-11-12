import {
  endOfWeek,
  isBefore,
  isToday,
  isTomorrow,
  isWithinInterval,
  startOfDay,
  startOfWeek,
} from "date-fns";
import type { ColorKey } from "@/lib/colors";
import { COLORS } from "@/lib/colors";
import type {
  Task,
  TaskColumn,
  TaskPriority,
  TaskStatus,
} from "@/features/tasks/types";
import { DEFAULT_TASK_COLUMNS } from "@/features/tasks/types";
import { fmt } from "@/lib/date";

export const STATUS_ORDER: TaskStatus[] = DEFAULT_TASK_COLUMNS.map((c) => c.id);

const DEFAULT_PILL: Record<string, string> = {
  todo: "bg-background text-foreground shadow-[0_0_0_1px_var(--border)]",
  in_progress: "bg-system-yellow/18 text-system-yellow-text",
  done: "bg-system-green/14 text-system-green-text",
};

const DEFAULT_BAR: Record<string, string> = {
  todo: "bg-secondary/60",
  in_progress: "bg-system-orange/10",
  done: "bg-system-green/10",
};

export const STATUS_PILL: Record<TaskStatus, string> = { ...DEFAULT_PILL };
export const STATUS_BAR: Record<TaskStatus, string> = { ...DEFAULT_BAR };

export function getStatusOrder(columns?: TaskColumn[]) {
  return (columns?.length ? columns : DEFAULT_TASK_COLUMNS).map((c) => c.id);
}

export function getColumn(columns: TaskColumn[] | undefined, id: string) {
  return (columns ?? DEFAULT_TASK_COLUMNS).find((c) => c.id === id);
}

export function getStatusLabel(columns: TaskColumn[] | undefined, id: string) {
  return getColumn(columns, id)?.label ?? id;
}

export function getStatusPill(columns: TaskColumn[] | undefined, id: string) {
  const column = getColumn(columns, id);
  if (DEFAULT_PILL[id] && (!column || column.color === defaultColorFor(id))) {
    return DEFAULT_PILL[id];
  }
  const color = column?.color ?? "gray";
  return cnColorPill(color);
}

export function getStatusBar(columns: TaskColumn[] | undefined, id: string) {
  const column = getColumn(columns, id);
  if (DEFAULT_BAR[id] && (!column || column.color === defaultColorFor(id))) {
    return DEFAULT_BAR[id];
  }
  const color = column?.color ?? "gray";
  return COLORS[color].soft;
}

function defaultColorFor(id: string): ColorKey {
  if (id === "todo") return "gray";
  if (id === "in_progress") return "yellow";
  if (id === "done") return "green";
  return "gray";
}

function cnColorPill(color: ColorKey) {
  return `${COLORS[color].soft} ${COLORS[color].text}`;
}

export const PRIORITY_BADGE: Record<TaskPriority, string> = {
  high: "bg-system-red text-white",
  medium: "bg-system-orange text-white",
  low: "bg-system-blue text-white",
};

export function taskKey(task: Task, categoryName?: string) {
  const prefix = (categoryName ?? "TSK")
    .normalize("NFD")
    .replace(/[^A-Za-z]/g, "")
    .slice(0, 3)
    .toUpperCase()
    .padEnd(3, "X");
  const digits = task.id.match(/\d+$/)?.[0];
  const number = digits
    ? digits.padStart(3, "0")
    : task.id.slice(-3).toUpperCase();
  return `${prefix}-${number}`;
}

export const PRIORITY_ORDER: Record<TaskPriority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export const PRIORITY_LIST: TaskPriority[] = ["high", "medium", "low"];

export const PRIORITY_META: Record<
  TaskPriority,
  { label: string; text: string; level: number }
> = {
  high: { label: "Priorité haute", text: "text-system-red", level: 3 },
  medium: {
    label: "Priorité moyenne",
    text: "text-system-orange",
    level: 2,
  },
  low: { label: "Priorité basse", text: "text-system-blue", level: 1 },
};

export type SortBy = "priority" | "due";

export function compareBy(by: SortBy) {
  return (a: Task, b: Task) =>
    by === "priority"
      ? PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
      : (a.dueDate?.getTime() ?? Number.POSITIVE_INFINITY) -
        (b.dueDate?.getTime() ?? Number.POSITIVE_INFINITY);
}

export function isTaskCompleted(task: Task) {
  return task.completed ?? task.status === "done";
}

export function isOverdue(task: Task, now = new Date()) {
  return (
    !isTaskCompleted(task) &&
    !!task.dueDate &&
    isBefore(task.dueDate, startOfDay(now))
  );
}

export function dueLabel(task: Task) {
  if (!task.dueDate) return null;
  const label = isToday(task.dueDate)
    ? "Aujourd'hui"
    : isTomorrow(task.dueDate)
      ? "Demain"
      : fmt(task.dueDate, "d MMM");
  return { label, overdue: isOverdue(task) };
}

export type DueFilter = "all" | "overdue" | "today" | "week" | "none";

export const DUE_FILTER_LABELS: Record<DueFilter, string> = {
  all: "Toutes",
  overdue: "En retard",
  today: "Aujourd'hui",
  week: "Cette semaine",
  none: "Sans date",
};

export function matchesDue(task: Task, filter: DueFilter, now = new Date()) {
  switch (filter) {
    case "all":
      return true;
    case "none":
      return !task.dueDate;
    case "overdue":
      return isOverdue(task, now);
    case "today":
      return !!task.dueDate && isToday(task.dueDate);
    case "week":
      return (
        !!task.dueDate &&
        isWithinInterval(task.dueDate, {
          start: startOfWeek(now, { weekStartsOn: 1 }),
          end: endOfWeek(now, { weekStartsOn: 1 }),
        })
      );
  }
}

export function sortTasks(a: Task, b: Task) {
  return (
    PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] ||
    (a.dueDate?.getTime() ?? Number.POSITIVE_INFINITY) -
      (b.dueDate?.getTime() ?? Number.POSITIVE_INFINITY)
  );
}
