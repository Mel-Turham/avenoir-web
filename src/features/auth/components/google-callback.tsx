"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { APP_ROUTES, withQuery } from "@/core/config/app-routes";
import { AuthStatusScreen } from "@/features/auth/components/auth-status-screen";
import { useSession } from "@/features/auth/hooks/use-session";

export function GoogleCallback() {
  const router = useRouter();
  const { status } = useSession();

  useEffect(() => {
    if (status === "authenticated") router.replace(APP_ROUTES.dashboard);
    if (status === "guest")
      router.replace(
        withQuery(APP_ROUTES.auth.login, { error: "google_failed" }),
      );
  }, [status, router]);

  return (
    <AuthStatusScreen
      status="mail"
      title="Connexion avec Google"
      description="Nous finalisons votre connexion, un instant…"
    />
  );
}
