import type { ColorKey } from "@/lib/colors";

export type TaskStatus = string;
export type TaskPriority = "low" | "medium" | "high";

export type Task = {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  completed?: boolean;
  dueDate?: Date;
  dueTime?: string;
  categoryId: string;
  assigneeId?: string;
};

export type TaskColumnIconKey =
  | "todo"
  | "in_progress"
  | "done"
  | "bookmark"
  | "flag"
  | "idea"
  | "rocket"
  | "checklist"
  | "bug"
  | "star"
  | "flash"
  | "target";

export type TaskColumn = {
  id: string;
  label: string;
  color: ColorKey;
  icon: TaskColumnIconKey;
};

export const DEFAULT_TASK_COLUMNS: TaskColumn[] = [
  { id: "todo", label: "À faire", color: "gray", icon: "todo" },
  { id: "in_progress", label: "En cours", color: "blue", icon: "in_progress" },
  { id: "review", label: "En revue", color: "purple", icon: "bookmark" },
  { id: "blocked", label: "Bloqué", color: "orange", icon: "flag" },
  { id: "testing", label: "À tester", color: "cyan", icon: "checklist" },
  { id: "ready", label: "Prêt", color: "green", icon: "target" },
];

export const TASK_STATUS_LABELS: Record<string, string> =
  Object.fromEntries(DEFAULT_TASK_COLUMNS.map((c) => [c.id, c.label]));

export const TASK_PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: "Basse",
  medium: "Moyenne",
  high: "Haute",
};
