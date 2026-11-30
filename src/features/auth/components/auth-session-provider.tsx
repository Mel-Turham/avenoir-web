"use client";

import type { ReactNode } from "react";
import { configureApiAuth } from "@/core/api/client";
import { useMonitoringIdentity } from "@/core/monitoring/use-monitoring-identity";
import { refreshSession } from "@/features/auth/api/auth.api";
import { useSessionBootstrap } from "@/features/auth/hooks/use-session";
import { useAuthStore } from "@/features/auth/store/auth-store";

configureApiAuth({
  getAccessToken: () => useAuthStore.getState().accessToken,
  refreshSession,
});

export function AuthSessionProvider({ children }: { children: ReactNode }) {
  useSessionBootstrap();
  useMonitoringIdentity();
  return children;
}
