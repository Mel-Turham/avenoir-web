"use client";

import { queryOptions, useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/core/query/query-keys";
import { useAuthStore } from "@/features/auth/store/auth-store";
import { usersApi } from "@/features/users/api/users.api";

const meQuery = (enabled: boolean) =>
  queryOptions({
    queryKey: queryKeys.users.me(),
    queryFn: async ({ signal }) => {
      const me = await usersApi.getMe(signal);
      useAuthStore.getState().setUser(me.user);
      return me;
    },
    enabled,
    staleTime: 5 * 60_000,
  });

const useAuthenticated = () =>
  useAuthStore((s) => s.status === "authenticated");

export function useMe() {
  return useQuery(meQuery(useAuthenticated()));
}

export function useCurrentUser() {
  return useAuthStore((s) => s.user);
}

export function useCurrentUserId() {
  return useAuthStore((s) => s.user?.id ?? "");
}

export function useUserSettings() {
  const { data } = useQuery({
    ...meQuery(useAuthenticated()),
    select: (me) => me.settings,
  });
  return data;
}
