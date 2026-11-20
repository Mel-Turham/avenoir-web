"use client";

import type { InfiniteData } from "@tanstack/react-query";
import { flattenPages } from "@/core/query/infinite-list";
import { queryKeys } from "@/core/query/query-keys";
import { useAllPages } from "@/core/query/use-all-pages";
import { eventsApi } from "@/features/calendar/api/events.api";

export type EventPage = Awaited<ReturnType<typeof eventsApi.list>>;

const flattenEvents = (data: InfiniteData<EventPage>) =>
  flattenPages(data, "events");

export function useEventsQuery(workspaceId: string) {
  return useAllPages({
    queryKey: queryKeys.events.list(workspaceId),
    fetchPage: (page, signal) => eventsApi.list(workspaceId, page, signal),
    select: flattenEvents,
  });
}
