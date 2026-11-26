import { format } from "date-fns";
import type {
  CreateTaskInput,
  UpdateTaskInput,
} from "@/core/api/endpoints/tasks.endpoints";
import type { Task } from "@/features/tasks/types";
import type { ApiTask } from "@/shared/types/task";

const DATE_PATTERN = "yyyy-MM-dd";

const parseDay = (value: string) => {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1);
};

const dayOf = (date: Date | undefined) =>
  date ? format(date, DATE_PATTERN) : null;

const timeOf = (task: Pick<Task, "dueDate" | "dueTime">) =>
  task.dueDate ? (task.dueTime ?? null) : null;

export const fromApiTask = (task: ApiTask): Task => ({
  id: task.id,
  title: task.title,
  description: task.description,
  status: task.status,
  priority: task.priority,
  completed: task.completed,
  dueDate: task.dueDate ? parseDay(task.dueDate) : undefined,
  dueTime: task.dueTime,
  categoryId: task.categoryId,
  assigneeId: task.assigneeId,
  createdById: task.createdById,
});

export const toCreateTaskInput = (task: Task): CreateTaskInput => ({
  title: task.title,
  description: task.description || null,
  status: task.status || undefined,
  priority: task.priority,
  completed: task.completed ?? false,
  dueDate: dayOf(task.dueDate),
  dueTime: timeOf(task),
  categoryId: task.categoryId || undefined,
  assigneeId: task.assigneeId ?? null,
});

export const toUpdateTaskInput = (
  before: Task,
  after: Task,
): UpdateTaskInput => {
  const patch: UpdateTaskInput = {};
  if (after.title !== before.title) patch.title = after.title;
  if ((after.description ?? "") !== (before.description ?? "")) {
    patch.description = after.description || null;
  }
  if (after.status !== before.status) patch.status = after.status;
  if (after.priority !== before.priority) patch.priority = after.priority;
  if (Boolean(after.completed) !== Boolean(before.completed)) {
    patch.completed = Boolean(after.completed);
  }
  if (dayOf(after.dueDate) !== dayOf(before.dueDate)) {
    patch.dueDate = dayOf(after.dueDate);
  }
  if (timeOf(after) !== timeOf(before)) patch.dueTime = timeOf(after);
  if (after.categoryId && after.categoryId !== before.categoryId) {
    patch.categoryId = after.categoryId;
  }
  if ((after.assigneeId ?? null) !== (before.assigneeId ?? null)) {
    patch.assigneeId = after.assigneeId ?? null;
  }
  return patch;
};
