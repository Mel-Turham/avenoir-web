import type { DragEndEvent, DragMoveEvent } from "@dnd-kit/react";
import { addDays, addMinutes, differenceInCalendarDays } from "date-fns";
import type { CalendarEvent } from "@/features/calendar/types";

export const TIMED_EVENT = "timed-event";
export const ALLDAY_EVENT = "allday-event";

export type EventDragData = { event: CalendarEvent; fromDay: Date };
export type DayDropData = { day: Date };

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

  const drag = source.data as EventDragData | undefined;
  const drop = target.data as DayDropData | undefined;
  if (!drag || !drop) return null;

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
  const original = (
    dragEvent.operation.source?.data as EventDragData | undefined
  )?.event;
  if (!moved || !original) return null;
  if (moved.start.getTime() === original.start.getTime()) return null;
  return moved;
}
