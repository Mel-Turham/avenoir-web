"use client";

import { type InfiniteData, useInfiniteQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { queryKeys } from "@/core/query/query-keys";
import { useAuthStore } from "@/features/auth/store/auth-store";
import { workspacesApi } from "@/features/workspaces/api/workspaces.api";

type WorkspacePage = Awaited<ReturnType<typeof workspacesApi.list>>;

const flattenWorkspaces = (data: InfiniteData<WorkspacePage>) =>
  data.pages.flatMap((page) => page.workspaces);

export function useWorkspaces() {
  const authenticated = useAuthStore((s) => s.status === "authenticated");
  const query = useInfiniteQuery({
    queryKey: queryKeys.workspaces.list(),
    queryFn: ({ pageParam, signal }) => workspacesApi.list(pageParam, signal),
    initialPageParam: 1,
    getNextPageParam: ({ pagination }) =>
      pagination.page < pagination.totalPages ? pagination.page + 1 : undefined,
    select: flattenWorkspaces,
    enabled: authenticated,
    staleTime: 5 * 60_000,
  });
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = query;

  useEffect(() => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return {
    ...query,
    isReady: query.isSuccess && !hasNextPage,
  };
}
