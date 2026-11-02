import type { DragEndEvent, DragMoveEvent } from "@dnd-kit/react";
import {
  addDays,
  addMinutes,
  differenceInCalendarDays,
  startOfDay,
} from "date-fns";
import type { CalendarEvent } from "@/features/calendar/types";
import { taskStart } from "@/features/tasks/lib/task-calendar";
import type { Task } from "@/features/tasks/types";
import { toTimeValue } from "@/lib/date";

export const TIMED_EVENT = "timed-event";
export const ALLDAY_EVENT = "allday-event";

export type EventDragData = { event: CalendarEvent; fromDay: Date };
export type TaskDragData = { task: Task; fromDay: Date };
export type CalendarDragData = EventDragData | TaskDragData;
export type DayDropData = { day: Date };

export const taskDragType = (task: Task) =>
  task.dueTime ? TIMED_EVENT : ALLDAY_EVENT;

export const eventDragType = (event: CalendarEvent) =>
  event.allDay ? ALLDAY_EVENT : TIMED_EVENT;

const snap15 = (minutes: number) => Math.round(minutes / 15) * 15;

type Operation = DragMoveEvent["operation"];

export function projectEventDrop(
  operation: Operation,
  options: { hourHeight?: number } = {},
): CalendarEvent | null {
  const { source, target, transform } = operation;
  if (!source || !target) return null;

  const drag = source.data as CalendarDragData | undefined;
  const drop = target.data as DayDropData | undefined;
  if (!drag || !drop || "task" in drag) return null;

  const days = differenceInCalendarDays(drop.day, drag.fromDay);
  const minutes =
    options.hourHeight && !drag.event.allDay
      ? snap15((transform.y / options.hourHeight) * 60)
      : 0;

  const shift = (date: Date) => addMinutes(addDays(date, days), minutes);
  return {
    ...drag.event,
    start: shift(drag.event.start),
    end: shift(drag.event.end),
  };
}

export function readEventDrop(
  dragEvent: DragEndEvent,
  options: { hourHeight?: number } = {},
): CalendarEvent | null {
  if (dragEvent.canceled) return null;
  const moved = projectEventDrop(dragEvent.operation, options);
  const data = dragEvent.operation.source?.data as CalendarDragData | undefined;
  const original = data && "event" in data ? data.event : undefined;
  if (!moved || !original) return null;
  if (moved.start.getTime() === original.start.getTime()) return null;
  return moved;
}

export function projectTaskDrop(
  operation: Operation,
  options: { hourHeight?: number } = {},
): Task | null {
  const { source, target, transform } = operation;
  if (!source || !target) return null;

  const drag = source.data as CalendarDragData | undefined;
  const drop = target.data as DayDropData | undefined;
  if (!drag || !drop || !("task" in drag) || !drag.task.dueDate) return null;

  const { task } = drag;
  const days = differenceInCalendarDays(drop.day, drag.fromDay);
  const start = taskStart(task);
  if (!start) return { ...task, dueDate: addDays(drag.fromDay, days) };

  const minutes = options.hourHeight
    ? snap15((transform.y / options.hourHeight) * 60)
    : 0;
  const moved = addMinutes(addDays(start, days), minutes);
  return { ...task, dueDate: startOfDay(moved), dueTime: toTimeValue(moved) };
}

export function readTaskDrop(
  dragEvent: DragEndEvent,
  options: { hourHeight?: number } = {},
): Task | null {
  if (dragEvent.canceled) return null;
  const moved = projectTaskDrop(dragEvent.operation, options);
  const data = dragEvent.operation.source?.data as CalendarDragData | undefined;
  const original = data && "task" in data ? data.task : undefined;
  if (!moved || !original) return null;
  const sameDay = moved.dueDate?.getTime() === original.dueDate?.getTime();
  return sameDay && moved.dueTime === original.dueTime ? null : moved;
}
