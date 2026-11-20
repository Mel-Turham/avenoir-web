"use client";

import {
  type InfiniteData,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import type {
  CreateCategoryInput,
  UpdateCategoryInput,
} from "@/core/api/endpoints/categories.endpoints";
import {
  removeItem,
  updateInfiniteList,
  upsertItem,
} from "@/core/query/infinite-list";
import { queryKeys } from "@/core/query/query-keys";
import { categoriesApi } from "@/features/categories/api/categories.api";
import type { Category } from "@/shared/types/category";
import { useAppActions, useAppStore } from "@/store/app-store";

type CategoryPages = InfiniteData<
  Awaited<ReturnType<typeof categoriesApi.list>>
>;

function useCategoriesCache() {
  const queryClient = useQueryClient();
  return (workspaceId: string, change: (list: Category[]) => Category[]) =>
    queryClient.setQueryData<CategoryPages>(
      queryKeys.categories.list(workspaceId),
      (data) => updateInfiniteList(data, "categories", change),
    );
}

function useSaved() {
  const updateCache = useCategoriesCache();
  const { upsertCategory } = useAppActions();
  return (workspaceId: string, category: Category) => {
    updateCache(workspaceId, upsertItem(category));
    upsertCategory(workspaceId, category);
  };
}

const useActiveWorkspaceId = () => useAppStore((s) => s.activeWorkspaceId);

export function useCreateCategory() {
  const workspaceId = useActiveWorkspaceId();
  const saved = useSaved();
  return useMutation({
    mutationFn: (body: CreateCategoryInput) =>
      categoriesApi.create(workspaceId, body),
    onSuccess: (category) => saved(workspaceId, category),
  });
}

export function useUpdateCategory() {
  const workspaceId = useActiveWorkspaceId();
  const saved = useSaved();
  return useMutation({
    mutationFn: ({
      categoryId,
      ...body
    }: UpdateCategoryInput & { categoryId: string }) =>
      categoriesApi.update(workspaceId, categoryId, body),
    onSuccess: (category) => saved(workspaceId, category),
  });
}

export function useDeleteCategory() {
  const workspaceId = useActiveWorkspaceId();
  const updateCache = useCategoriesCache();
  const { removeCategory } = useAppActions();
  return useMutation({
    mutationFn: (categoryId: string) =>
      categoriesApi.remove(workspaceId, categoryId),
    onSuccess: ({ fallbackCategoryId }, categoryId) => {
      updateCache(workspaceId, removeItem(categoryId));
      removeCategory(workspaceId, categoryId, fallbackCategoryId ?? "");
    },
  });
}
