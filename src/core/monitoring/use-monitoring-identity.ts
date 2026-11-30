"use client";

import * as Sentry from "@sentry/nextjs";
import posthog from "posthog-js";
import { useEffect } from "react";
import { useAuthStore } from "@/features/auth/store/auth-store";

export function useMonitoringIdentity() {
  const user = useAuthStore((state) => state.user);
  const status = useAuthStore((state) => state.status);

  useEffect(() => {
    if (user) {
      Sentry.setUser({
        id: user.id,
        email: user.email,
        username: user.username ?? undefined,
      });
      if (posthog.__loaded) {
        posthog.identify(user.id, {
          email: user.email,
          name: user.name,
          username: user.username,
        });
      }
      return;
    }

    if (status === "guest") {
      Sentry.setUser(null);
      if (posthog.__loaded && posthog._isIdentified()) {
        posthog.reset();
      }
    }
  }, [user, status]);
}
