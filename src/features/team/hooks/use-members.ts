"use client";

import { type InfiniteData, useInfiniteQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { queryKeys } from "@/core/query/query-keys";
import { membersApi } from "@/features/team/api/members.api";

type MembersPage = Awaited<ReturnType<typeof membersApi.list>>;

const flattenMembers = (data: InfiniteData<MembersPage>) => ({
  members: data.pages.flatMap((page) => page.members),
  memberships: data.pages.flatMap((page) => page.memberships),
});

export function useMembersQuery(workspaceId: string) {
  const query = useInfiniteQuery({
    queryKey: queryKeys.workspaces.members(workspaceId),
    queryFn: ({ pageParam, signal }) =>
      membersApi.list(workspaceId, pageParam, signal),
    initialPageParam: 1,
    getNextPageParam: ({ pagination }) =>
      pagination.page < pagination.totalPages ? pagination.page + 1 : undefined,
    select: flattenMembers,
    staleTime: 5 * 60_000,
  });
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = query;

  useEffect(() => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return query;
}
