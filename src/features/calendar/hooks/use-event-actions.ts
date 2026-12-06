"use client";

import { type InfiniteData, useQueryClient } from "@tanstack/react-query";
import { sileo } from "sileo";
import { ApiError } from "@/core/api/api-error";
import { updateInfiniteList } from "@/core/query/infinite-list";
import { resolveId, trackCreation } from "@/core/query/pending-ids";
import { queryKeys } from "@/core/query/query-keys";
import {
  toCreateEventInput,
  toUpdateEventInput,
} from "@/features/calendar/api/event-mapper";
import { eventsApi } from "@/features/calendar/api/events.api";
import {
  canMoveEvent,
  IMPORTED_SOURCE_LABEL,
  importedSource,
} from "@/features/calendar/lib/events";
import type { EventPage } from "@/features/calendar/hooks/use-events-query";
import type { CalendarEvent } from "@/features/calendar/types";
import { useAppActions, useAppStoreApi } from "@/store/app-store";

export function useEventActions() {
  const store = useAppStoreApi();
  const local = useAppActions();
  const queryClient = useQueryClient();

  const activeId = () => store.getState().activeWorkspaceId;
  const eventsOf = (workspaceId: string) =>
    store.getState().workspaceData[workspaceId]?.events ?? [];

  const commit = (workspaceId: string) => {
    const events = eventsOf(workspaceId);
    queryClient.setQueryData<InfiniteData<EventPage>>(
      queryKeys.events.list(workspaceId),
      (pages) => updateInfiniteList(pages, "events", () => events),
    );
  };

  const run = <T>(
    workspaceId: string,
    title: string,
    request: () => Promise<T>,
    onSuccess?: (result: T) => void,
  ) => {
    request()
      .then((result) => {
        onSuccess?.(result);
        commit(workspaceId);
        queryClient.invalidateQueries({ queryKey: queryKeys.stats.all });
      })
      .catch((error) => {
        sileo.error({ title, description: ApiError.from(error).message });
        queryClient.invalidateQueries({
          queryKey: queryKeys.events.list(workspaceId),
        });
      });
  };

  const readOnly = (event: CalendarEvent | undefined) => {
    if (!event || canMoveEvent(event)) return false;
    const source = importedSource(event);
    sileo.info({
      title: "Événement en lecture seule",
      description: source
        ? `Modifiez-le depuis ${IMPORTED_SOURCE_LABEL[source]}.`
        : "Seuls son créateur, le propriétaire et les admins peuvent le modifier.",
    });
    return true;
  };

  const saveEvent = (event: CalendarEvent) => {
    const workspaceId = activeId();
    const before = eventsOf(workspaceId).find((e) => e.id === event.id);
    if (readOnly(before)) return;
    local.saveEvent(event);

    if (!before) {
      run(
        workspaceId,
        "Événement non créé",
        () =>
          trackCreation(
            event.id,
            eventsApi.create(workspaceId, toCreateEventInput(event)),
          ),
        (created) => local.replaceEvent(workspaceId, event.id, created),
      );
      return;
    }

    const patch = toUpdateEventInput(before, event);
    if (!Object.keys(patch).length) return;
    run(
      workspaceId,
      "Événement non enregistré",
      async () =>
        eventsApi.update(workspaceId, await resolveId(event.id), patch),
      (saved) => local.replaceEvent(workspaceId, event.id, saved),
    );
  };

  const deleteEvent = (id: string) => {
    const workspaceId = activeId();
    if (readOnly(eventsOf(workspaceId).find((e) => e.id === id))) return;
    local.deleteEvent(id);
    run(workspaceId, "Événement non supprimé", async () =>
      eventsApi.remove(workspaceId, await resolveId(id)),
    );
  };

  return { saveEvent, deleteEvent };
}
