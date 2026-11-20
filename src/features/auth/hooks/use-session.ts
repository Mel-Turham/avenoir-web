"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/core/query/query-keys";
import { refreshSession } from "@/features/auth/api/auth.api";
import { useAuthStore } from "@/features/auth/store/auth-store";

export function useSessionBootstrap() {
  const status = useAuthStore((s) => s.status);
  return useQuery({
    queryKey: queryKeys.auth.session(),
    queryFn: async () => {
      await refreshSession();
      return useAuthStore.getState().status;
    },
    enabled: status === "pending",
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: Number.POSITIVE_INFINITY,
    retry: false,
  });
}

export function useSession() {
  const status = useAuthStore((s) => s.status);
  const user = useAuthStore((s) => s.user);
  return { status, user, isAuthenticated: status === "authenticated" };
}
