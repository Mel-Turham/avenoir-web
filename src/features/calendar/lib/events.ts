import { differenceInMinutes, endOfDay, max, min, startOfDay } from "date-fns";
import type { CalendarEvent } from "@/features/calendar/types";
import {
  TASK_SLOT_MINUTES,
  taskStart,
  tasksOn,
} from "@/features/tasks/lib/task-calendar";
import type { Task } from "@/features/tasks/types";
import { formatTime, type TimeFormat } from "@/lib/date";

export const IMPORTED_SOURCE_LABEL = {
  google: "Google Agenda",
  outlook: "Outlook",
} as const;

export function importedSource(event: CalendarEvent) {
  return event.source === "google" || event.source === "outlook"
    ? event.source
    : null;
}

export function canMoveEvent(event: CalendarEvent) {
  return event.canEdit !== false && importedSource(event) === null;
}

export function formatEventRange(event: CalendarEvent, timeFormat: TimeFormat) {
  if (event.allDay) return "Toute la journée";
  return `${formatTime(event.start, timeFormat)} – ${formatTime(event.end, timeFormat)}`;
}

export function eventMinutes(event: CalendarEvent) {
  return event.allDay ? 0 : differenceInMinutes(event.end, event.start);
}

export function occursOn(event: CalendarEvent, day: Date) {
  const dayStart = startOfDay(day);
  if (event.allDay) {
    return (
      startOfDay(event.start) <= dayStart && startOfDay(event.end) >= dayStart
    );
  }
  return event.start <= endOfDay(day) && event.end > dayStart;
}

export function eventsOn(events: CalendarEvent[], day: Date) {
  return events
    .filter((e) => occursOn(e, day))
    .sort(
      (a, b) =>
        Number(b.allDay) - Number(a.allDay) ||
        a.start.getTime() - b.start.getTime(),
    );
}

export type GridItem =
  | { type: "event"; event: CalendarEvent }
  | { type: "task"; task: Task };

export type PositionedItem = {
  item: GridItem;
  top: number;
  height: number;
  column: number;
  columns: number;
};

function timedEvent(event: CalendarEvent, day: Date) {
  const dayStart = startOfDay(day);
  const start = max([event.start, dayStart]);
  const end = min([event.end, endOfDay(day)]);
  const top = differenceInMinutes(start, dayStart);
  const height = Math.max(differenceInMinutes(end, start), 15);
  return {
    item: { type: "event", event } as GridItem,
    top,
    bottom: top + height,
  };
}

function timedTask(task: Task, start: Date, day: Date) {
  const top = differenceInMinutes(start, startOfDay(day));
  return {
    item: { type: "task", task } as GridItem,
    top,
    bottom: top + TASK_SLOT_MINUTES,
  };
}

export function layoutDay(
  events: CalendarEvent[],
  tasks: Task[],
  day: Date,
): PositionedItem[] {
  const items = [
    ...events
      .filter((e) => !e.allDay && occursOn(e, day))
      .map((event) => timedEvent(event, day)),
    ...tasksOn(tasks, day).flatMap((task) => {
      const start = taskStart(task);
      return start ? [timedTask(task, start, day)] : [];
    }),
  ].sort((a, b) => a.top - b.top || b.bottom - a.bottom);

  const result: PositionedItem[] = [];
  let group: PositionedItem[] = [];
  let columnsEnd: number[] = [];
  let groupEnd = -1;

  const closeGroup = () => {
    for (const item of group) item.columns = columnsEnd.length;
    group = [];
    columnsEnd = [];
  };

  for (const item of items) {
    if (item.top >= groupEnd) closeGroup();

    let column = columnsEnd.findIndex((end) => end <= item.top);
    if (column === -1) {
      column = columnsEnd.length;
      columnsEnd.push(item.bottom);
    } else {
      columnsEnd[column] = item.bottom;
    }

    const positioned: PositionedItem = {
      item: item.item,
      top: item.top,
      height: item.bottom - item.top,
      column,
      columns: 1,
    };
    group.push(positioned);
    result.push(positioned);
    groupEnd = Math.max(groupEnd, item.bottom);
  }
  closeGroup();

  return result;
}

function gridItemOrder(item: GridItem) {
  if (item.type === "event") {
    return item.event.allDay ? -1 : item.event.start.getTime();
  }
  return taskStart(item.task)?.getTime() ?? -1;
}

export function dayItems(
  events: CalendarEvent[],
  tasks: Task[],
  day: Date,
): GridItem[] {
  return [
    ...eventsOn(events, day).map(
      (event): GridItem => ({ type: "event", event }),
    ),
    ...tasksOn(tasks, day).map((task): GridItem => ({ type: "task", task })),
  ].sort((a, b) => gridItemOrder(a) - gridItemOrder(b));
}
