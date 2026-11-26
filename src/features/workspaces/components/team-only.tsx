"use client";

import { useRouter } from "next/navigation";
import { type ReactNode, useEffect } from "react";
import { APP_ROUTES } from "@/core/config/app-routes";
import { useIsPersonal } from "@/features/workspaces/hooks/use-permissions";

export function TeamOnly({ children }: { children: ReactNode }) {
  const router = useRouter();
  const isPersonal = useIsPersonal();

  useEffect(() => {
    if (isPersonal) router.replace(APP_ROUTES.dashboard);
  }, [isPersonal, router]);

  if (isPersonal) return null;
  return children;
}
