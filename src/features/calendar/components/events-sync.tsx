"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { queryKeys } from "@/core/query/query-keys";
import { useSocketEvent } from "@/core/realtime/realtime-provider";
import { useEventsQuery } from "@/features/calendar/hooks/use-events-query";
import { useAppActions, useAppStore } from "@/store/app-store";

export function EventsSync() {
  const workspaceId = useAppStore((s) => s.activeWorkspaceId);
  const { data: events } = useEventsQuery(workspaceId);
  const { syncEvents } = useAppActions();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (events) syncEvents(workspaceId, events);
  }, [workspaceId, events, syncEvents]);

  useSocketEvent("calendar:synced", ({ workspaceId: synced }) => {
    queryClient.invalidateQueries({ queryKey: queryKeys.events.list(synced) });
    queryClient.invalidateQueries({
      queryKey: queryKeys.categories.list(synced),
    });
    queryClient.invalidateQueries({ queryKey: queryKeys.stats.all });
    queryClient.invalidateQueries({
      queryKey: queryKeys.integrations.status(),
    });
  });

  return null;
}
