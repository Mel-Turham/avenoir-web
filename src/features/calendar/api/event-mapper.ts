import type {
  CreateEventInput,
  UpdateEventInput,
} from "@/core/api/endpoints/events.endpoints";
import type { CalendarEvent } from "@/features/calendar/types";
import type { ApiEvent } from "@/shared/types/event";

export const fromApiEvent = (event: ApiEvent): CalendarEvent => ({
  id: event.id,
  title: event.title,
  description: event.description,
  location: event.location,
  start: new Date(event.start),
  end: new Date(event.end),
  allDay: event.allDay,
  categoryId: event.categoryId,
  attendeeIds: event.attendeeIds,
  status: event.status,
  canEdit: event.canEdit,
  createdById: event.createdById,
  source: event.source ?? "avenoir",
  externalUrl: event.externalUrl,
});

export const toCreateEventInput = (event: CalendarEvent): CreateEventInput => ({
  title: event.title,
  description: event.description || null,
  location: event.location || null,
  start: event.start.toISOString(),
  end: event.end.toISOString(),
  allDay: event.allDay,
  categoryId: event.categoryId || undefined,
  attendeeIds: event.attendeeIds,
  status: event.status,
});

const sameIds = (a: string[], b: string[]) =>
  a.length === b.length && a.every((id) => b.includes(id));

export const toUpdateEventInput = (
  before: CalendarEvent,
  after: CalendarEvent,
): UpdateEventInput => {
  const patch: UpdateEventInput = {};
  if (after.title !== before.title) patch.title = after.title;
  if ((after.description ?? "") !== (before.description ?? "")) {
    patch.description = after.description || null;
  }
  if ((after.location ?? "") !== (before.location ?? "")) {
    patch.location = after.location || null;
  }
  if (after.start.getTime() !== before.start.getTime()) {
    patch.start = after.start.toISOString();
  }
  if (after.end.getTime() !== before.end.getTime()) {
    patch.end = after.end.toISOString();
  }
  if (after.allDay !== before.allDay) patch.allDay = after.allDay;
  if (after.categoryId && after.categoryId !== before.categoryId) {
    patch.categoryId = after.categoryId;
  }
  if (!sameIds(after.attendeeIds, before.attendeeIds)) {
    patch.attendeeIds = after.attendeeIds;
  }
  if (after.status !== before.status) patch.status = after.status;
  return patch;
};
