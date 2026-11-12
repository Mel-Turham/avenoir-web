import type { CalendarEvent } from "@/features/calendar/types";
import type { Category } from "@/features/categories/types";
import type { Task, TaskColumn } from "@/features/tasks/types";
import type { ColorKey } from "@/lib/colors";

export type WorkspaceKind = "personal" | "team";

export type Workspace = {
  id: string;
  name: string;
  color: ColorKey;
  kind: WorkspaceKind;
};

export type WorkspaceData = {
  events: CalendarEvent[];
  tasks: Task[];
  categories: Category[];
  taskColumns: TaskColumn[];
  memberIds: string[];
};
