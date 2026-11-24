"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/core/query/query-keys";
import { usersApi } from "@/features/users/api/users.api";
import type { ApiSession } from "@/shared/types/session";

const key = queryKeys.users.sessions();

export function useSessions() {
  return useQuery({
    queryKey: key,
    queryFn: ({ signal }) => usersApi.listSessions(signal),
    staleTime: 30_000,
  });
}

export function useRevokeSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: usersApi.revokeSession,
    onSuccess: (_result, sessionId) =>
      queryClient.setQueryData<ApiSession[]>(key, (sessions) =>
        sessions?.filter((session) => session.id !== sessionId),
      ),
    onSettled: () => queryClient.invalidateQueries({ queryKey: key }),
  });
}

export function useRevokeOtherSessions() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: usersApi.revokeOtherSessions,
    onSuccess: () =>
      queryClient.setQueryData<ApiSession[]>(key, (sessions) =>
        sessions?.filter((session) => session.current),
      ),
    onSettled: () => queryClient.invalidateQueries({ queryKey: key }),
  });
}
