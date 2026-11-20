"use client";

import { useRouter } from "next/navigation";
import { type ReactNode, useEffect } from "react";
import { APP_ROUTES } from "@/core/config/app-routes";
import { useSession } from "@/features/auth/hooks/use-session";
import { postAuthRedirect } from "@/features/auth/lib/post-auth-redirect";

export function RequireAuth({
  children,
  fallback,
}: {
  children: ReactNode;
  fallback: ReactNode;
}) {
  const router = useRouter();
  const { status } = useSession();

  useEffect(() => {
    if (status === "guest") router.replace(APP_ROUTES.auth.login);
  }, [status, router]);

  return status === "authenticated" ? children : fallback;
}

export function GuestOnly({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { status } = useSession();

  useEffect(() => {
    if (status === "authenticated") router.replace(postAuthRedirect());
  }, [status, router]);

  return children;
}
