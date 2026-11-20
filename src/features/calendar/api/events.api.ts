import { apiRequest } from "@/core/api/client";
import { endpoints } from "@/core/api/endpoints";
import type {
  CreateEventInput,
  UpdateEventInput,
} from "@/core/api/endpoints/events.endpoints";
import { fromApiEvent } from "@/features/calendar/api/event-mapper";

export const EVENTS_PAGE_SIZE = 100;

export const eventsApi = {
  list: async (workspaceId: string, page: number, signal?: AbortSignal) => {
    const { events, pagination } = await apiRequest(endpoints.events.list, {
      params: { workspaceId },
      query: { page, limit: EVENTS_PAGE_SIZE },
      signal,
    });
    return { events: events.map(fromApiEvent), pagination };
  },
  create: async (workspaceId: string, body: CreateEventInput) => {
    const { event } = await apiRequest(endpoints.events.create, {
      params: { workspaceId },
      body,
    });
    return fromApiEvent(event);
  },
  update: async (
    workspaceId: string,
    eventId: string,
    body: UpdateEventInput,
  ) => {
    const { event } = await apiRequest(endpoints.events.update, {
      params: { workspaceId, eventId },
      body,
    });
    return fromApiEvent(event);
  },
  remove: (workspaceId: string, eventId: string) =>
    apiRequest(endpoints.events.remove, { params: { workspaceId, eventId } }),
};
