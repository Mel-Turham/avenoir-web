import { isSameDay } from "date-fns";
import type { Task } from "@/features/tasks/types";
import { formatTime, type TimeFormat, withTime } from "@/lib/date";

export const TASK_SLOT_MINUTES = 30;

export function taskStart(task: Task) {
  return task.dueDate && task.dueTime
    ? withTime(task.dueDate, task.dueTime)
    : null;
}

export function tasksOn(tasks: Task[], day: Date) {
  return tasks.filter((t) => t.dueDate && isSameDay(t.dueDate, day));
}

export function formatTaskTime(task: Task, timeFormat: TimeFormat) {
  const start = taskStart(task);
  return start ? formatTime(start, timeFormat) : null;
}
