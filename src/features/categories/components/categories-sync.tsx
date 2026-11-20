"use client";

import { useEffect } from "react";
import { useCategoriesQuery } from "@/features/categories/hooks/use-categories";
import { useAppActions, useAppStore } from "@/store/app-store";

export function CategoriesSync() {
  const workspaceId = useAppStore((s) => s.activeWorkspaceId);
  const { data: categories } = useCategoriesQuery(workspaceId);
  const { syncCategories } = useAppActions();

  useEffect(() => {
    if (categories) syncCategories(workspaceId, categories);
  }, [workspaceId, categories, syncCategories]);

  return null;
}
