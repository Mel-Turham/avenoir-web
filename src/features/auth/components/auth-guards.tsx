"use client";

import { useRouter } from "next/navigation";
import { type ReactNode, useEffect } from "react";
import { APP_ROUTES } from "@/core/config/app-routes";
import { useSession } from "@/features/auth/hooks/use-session";
import { postAuthRedirect } from "@/features/auth/lib/post-auth-redirect";

export function GuestOnly({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { status } = useSession();

  useEffect(() => {
    if (status === "authenticated") router.replace(postAuthRedirect());
  }, [status, router]);

  return children;
}
