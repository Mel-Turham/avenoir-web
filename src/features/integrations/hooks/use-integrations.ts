"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { queryKeys } from "@/core/query/query-keys";
import { integrationsApi } from "@/features/integrations/api/integrations.api";
import type { IntegrationsStatus } from "@/shared/types/integration";

const SYNC_POLL_MS = 2_000;

const isSyncing = (status: IntegrationsStatus | undefined) =>
  Boolean(status?.google.syncing || status?.outlook.syncing);

function useRefreshCalendarData() {
  const queryClient = useQueryClient();
  return () => {
    for (const key of [
      queryKeys.events.all,
      queryKeys.categories.all,
      queryKeys.stats.all,
    ]) {
      queryClient.invalidateQueries({ queryKey: key });
    }
  };
}

export function useIntegrations() {
  const refreshCalendarData = useRefreshCalendarData();
  const query = useQuery({
    queryKey: queryKeys.integrations.status(),
    queryFn: ({ signal }) => integrationsApi.status(signal),
    refetchInterval: (state) =>
      isSyncing(state.state.data) ? SYNC_POLL_MS : false,
  });
  const syncing = isSyncing(query.data);
  const wasSyncing = useRef(syncing);

  useEffect(() => {
    if (wasSyncing.current && !syncing) refreshCalendarData();
    wasSyncing.current = syncing;
  });

  return query;
}

function useSetStatus() {
  const queryClient = useQueryClient();
  return (status: IntegrationsStatus) =>
    queryClient.setQueryData(queryKeys.integrations.status(), status);
}

function useInvalidateStatus() {
  const queryClient = useQueryClient();
  return () =>
    queryClient.invalidateQueries({
      queryKey: queryKeys.integrations.status(),
    });
}

export function useConnectCalendar() {
  return useMutation({
    mutationFn: integrationsApi.connect,
    onSuccess: (url) => window.location.assign(url),
  });
}

export function useUpdateCalendars() {
  const setStatus = useSetStatus();
  const refreshCalendarData = useRefreshCalendarData();
  return useMutation({
    mutationFn: integrationsApi.updateCalendars,
    onSuccess: (status) => {
      setStatus(status);
      refreshCalendarData();
    },
  });
}

export function useSyncCalendar() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: integrationsApi.sync,
    onSuccess: (_, provider) =>
      queryClient.setQueryData<IntegrationsStatus>(
        queryKeys.integrations.status(),
        (status) =>
          status && {
            ...status,
            [provider]: { ...status[provider], syncing: true, lastError: null },
          },
      ),
  });
}

export function useDisconnectCalendar() {
  const invalidate = useInvalidateStatus();
  const refreshCalendarData = useRefreshCalendarData();
  return useMutation({
    mutationFn: integrationsApi.disconnect,
    onSuccess: () => {
      invalidate();
      refreshCalendarData();
    },
  });
}
