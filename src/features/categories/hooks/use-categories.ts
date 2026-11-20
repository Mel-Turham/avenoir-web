"use client";

import { type InfiniteData, useInfiniteQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { flattenPages } from "@/core/query/infinite-list";
import { queryKeys } from "@/core/query/query-keys";
import { categoriesApi } from "@/features/categories/api/categories.api";

type CategoryPage = Awaited<ReturnType<typeof categoriesApi.list>>;

const flattenCategories = (data: InfiniteData<CategoryPage>) =>
  flattenPages(data, "categories");

export function useCategoriesQuery(workspaceId: string) {
  const query = useInfiniteQuery({
    queryKey: queryKeys.categories.list(workspaceId),
    queryFn: ({ pageParam, signal }) =>
      categoriesApi.list(workspaceId, pageParam, signal),
    initialPageParam: 1,
    getNextPageParam: ({ pagination }) =>
      pagination.page < pagination.totalPages ? pagination.page + 1 : undefined,
    select: flattenCategories,
    staleTime: 5 * 60_000,
  });
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = query;

  useEffect(() => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return query;
}
