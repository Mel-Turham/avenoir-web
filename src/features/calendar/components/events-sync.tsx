"use client";

import { useEffect } from "react";
import { useEventsQuery } from "@/features/calendar/hooks/use-events-query";
import { useAppActions, useAppStore } from "@/store/app-store";

export function EventsSync() {
  const workspaceId = useAppStore((s) => s.activeWorkspaceId);
  const { data: events } = useEventsQuery(workspaceId);
  const { syncEvents } = useAppActions();

  useEffect(() => {
    if (events) syncEvents(workspaceId, events);
  }, [workspaceId, events, syncEvents]);

  return null;
}
