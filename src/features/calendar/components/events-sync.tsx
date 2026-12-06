"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { queryKeys } from "@/core/query/query-keys";
import { useSocketEvent } from "@/core/realtime/realtime-provider";
import { useEventsQuery } from "@/features/calendar/hooks/use-events-query";
import {
  useIntegrations,
  useSyncCalendar,
} from "@/features/integrations/hooks/use-integrations";
import type { CalendarProvider } from "@/shared/types/integration";
import { useAppActions, useAppStore } from "@/store/app-store";

const FOCUS_SYNC_INTERVAL_MS = 5 * 60_000;
const PROVIDERS: CalendarProvider[] = ["google", "outlook"];

function useSyncOnReturn() {
  const { data: status } = useIntegrations();
  const sync = useSyncCalendar();
  const lastSync = useRef<Partial<Record<CalendarProvider, number>>>({});
  const latest = useRef({ status, sync });

  useEffect(() => {
    latest.current = { status, sync };
  });

  useEffect(() => {
    const syncConnected = () => {
      if (document.visibilityState !== "visible") return;
      const { status, sync } = latest.current;
      const now = Date.now();
      for (const provider of PROVIDERS) {
        const integration = status?.[provider];
        if (!integration?.connected || integration.status !== "active") {
          continue;
        }
        if (integration.syncing) continue;
        if (now - (lastSync.current[provider] ?? 0) < FOCUS_SYNC_INTERVAL_MS) {
          continue;
        }
        lastSync.current[provider] = now;
        sync.mutate(provider);
      }
    };

    document.addEventListener("visibilitychange", syncConnected);
    window.addEventListener("focus", syncConnected);
    return () => {
      document.removeEventListener("visibilitychange", syncConnected);
      window.removeEventListener("focus", syncConnected);
    };
  }, []);
}

export function EventsSync() {
  const workspaceId = useAppStore((s) => s.activeWorkspaceId);
  const { data: events } = useEventsQuery(workspaceId);
  const { syncEvents } = useAppActions();
  const queryClient = useQueryClient();

  useSyncOnReturn();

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
