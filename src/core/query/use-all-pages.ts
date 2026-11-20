"use client";

import {
  type InfiniteData,
  type QueryKey,
  useInfiniteQuery,
} from "@tanstack/react-query";
import { useEffect } from "react";
import type { Pagination } from "@/shared/types/api";

type Page = { pagination: Pagination };

export const nextPageOf = ({ pagination }: Page) =>
  pagination.page < pagination.totalPages ? pagination.page + 1 : undefined;

export function useAllPages<TPage extends Page, TData>({
  queryKey,
  fetchPage,
  select,
  staleTime = 5 * 60_000,
  enabled = true,
  refetchInterval,
}: {
  queryKey: QueryKey;
  fetchPage: (page: number, signal: AbortSignal) => Promise<TPage>;
  select: (data: InfiniteData<TPage, number>) => TData;
  staleTime?: number;
  enabled?: boolean;
  refetchInterval?: number;
}) {
  const query = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam, signal }) => fetchPage(pageParam, signal),
    initialPageParam: 1,
    getNextPageParam: nextPageOf,
    select,
    staleTime,
    enabled,
    refetchInterval,
  });
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = query;

  useEffect(() => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return { ...query, isComplete: query.isSuccess && !hasNextPage };
}
