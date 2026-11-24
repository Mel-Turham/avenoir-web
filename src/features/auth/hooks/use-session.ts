"use client";

import { useQuery } from "@tanstack/react-query";
import { useSyncExternalStore } from "react";
import { SESSION_COOKIE } from "@/core/config/session-cookie";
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

const hasSessionCookie = () =>
  document.cookie
    .split("; ")
    .some((entry) => entry.startsWith(`${SESSION_COOKIE.name}=`));

const subscribeToCookies = (onChange: () => void) => {
  const store = window.cookieStore;
  if (!store) return () => undefined;
  store.addEventListener("change", onChange);
  return () => store.removeEventListener("change", onChange);
};

export function useHasSession() {
  const authenticated = useAuthStore((s) => s.status === "authenticated");
  const marked = useSyncExternalStore(
    subscribeToCookies,
    hasSessionCookie,
    () => false,
  );
  return authenticated || marked;
}

export function useSession() {
  const status = useAuthStore((s) => s.status);
  const user = useAuthStore((s) => s.user);
  return { status, user, isAuthenticated: status === "authenticated" };
}
