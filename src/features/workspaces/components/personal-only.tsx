"use client";

import { useRouter } from "next/navigation";
import { type ReactNode, useEffect } from "react";
import { APP_ROUTES } from "@/core/config/app-routes";
import { selectActiveWorkspace, useAppStore } from "@/store/app-store";

export function PersonalOnly({ children }: { children: ReactNode }) {
  const router = useRouter();
  const workspace = useAppStore(selectActiveWorkspace);
  const shared = Boolean(workspace) && workspace?.kind !== "personal";

  useEffect(() => {
    if (shared) router.replace(APP_ROUTES.dashboard);
  }, [shared, router]);

  if (shared) return null;
  return children;
}
