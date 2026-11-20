"use client";

import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import { queryKeys } from "@/core/query/query-keys";
import {
  TIMEZONES_PAGE_SIZE,
  timezonesApi,
} from "@/features/timezones/api/timezones.api";

export function useTimezones(search: string, enabled = true) {
  const query = useInfiniteQuery({
    queryKey: queryKeys.timezones.list(search),
    queryFn: ({ pageParam, signal }) =>
      timezonesApi.list(
        {
          page: pageParam,
          limit: TIMEZONES_PAGE_SIZE,
          search: search || undefined,
        },
        signal,
      ),
    initialPageParam: 1,
    getNextPageParam: ({ pagination }) =>
      pagination.page < pagination.totalPages ? pagination.page + 1 : undefined,
    placeholderData: keepPreviousData,
    staleTime: 60 * 60_000,
    enabled,
  });
  const timezones = query.data?.pages.flatMap((page) => page.timezones) ?? [];
  const total = query.data?.pages[0]?.pagination.total ?? 0;
  return { ...query, timezones, total };
}
