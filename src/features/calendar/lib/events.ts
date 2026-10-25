import { differenceInMinutes, endOfDay, max, min, startOfDay } from "date-fns";
import type { CalendarEvent } from "@/features/calendar/types";
import { formatTime, type TimeFormat } from "@/lib/date";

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

export type PositionedEvent = {
  event: CalendarEvent;
  top: number;
  height: number;
  column: number;
  columns: number;
};

export function layoutDay(
  events: CalendarEvent[],
  day: Date,
): PositionedEvent[] {
  const dayStart = startOfDay(day);
  const dayEnd = endOfDay(day);

  const items = events
    .filter((e) => !e.allDay && occursOn(e, day))
    .map((event) => {
      const start = max([event.start, dayStart]);
      const end = min([event.end, dayEnd]);
      const top = differenceInMinutes(start, dayStart);
      const height = Math.max(differenceInMinutes(end, start), 15);
      return { event, top, bottom: top + height };
    })
    .sort((a, b) => a.top - b.top || b.bottom - a.bottom);

  const result: PositionedEvent[] = [];
  let group: PositionedEvent[] = [];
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

    const positioned: PositionedEvent = {
      event: item.event,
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
