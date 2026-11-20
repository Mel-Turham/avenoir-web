import type { UserColor } from "@/shared/types/user";

export type TaskPriority = "low" | "medium" | "high";

export type TaskColumnIcon =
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

export type ApiTaskColumn = {
  id: string;
  label: string;
  color: UserColor;
  icon: TaskColumnIcon;
};

export type ApiTask = {
  id: string;
  title: string;
  description?: string;
  status: string;
  priority: TaskPriority;
  completed: boolean;
  dueDate?: string;
  dueTime?: string;
  categoryId: string;
  assigneeId?: string;
  createdById: string | null;
  createdAt: string;
  updatedAt: string;
};

export type TaskDueFilter = "all" | "overdue" | "today" | "week" | "none";
