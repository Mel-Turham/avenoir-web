"use client";

import { type InfiniteData, useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/core/query/query-keys";
import { useAllPages } from "@/core/query/use-all-pages";
import { statsApi } from "@/features/dashboard/api/stats.api";

const LIVE_MS = 60_000;

type TeamPage = Awaited<ReturnType<typeof statsApi.team>>;
type CategoryPage = Awaited<ReturnType<typeof statsApi.categories>>;

const mergeTeam = (data: InfiniteData<TeamPage>) => ({
  stats: data.pages.flatMap((page) => page.stats),
  weekDays: data.pages[0]?.weekDays ?? [],
});

const mergeCategories = (data: InfiniteData<CategoryPage>) => ({
  stats: data.pages.flatMap((page) => page.stats),
  totalMinutes: data.pages[0]?.totalMinutes ?? 0,
  weekDays: data.pages[0]?.weekDays ?? [],
});

export function useDashboardQuery(workspaceId: string) {
  return useQuery({
    queryKey: queryKeys.stats.dashboard(workspaceId),
    queryFn: ({ signal }) => statsApi.dashboard(workspaceId, signal),
    staleTime: 30_000,
    refetchInterval: LIVE_MS,
  });
}

export function useTeamStatsQuery(workspaceId: string) {
  return useAllPages({
    queryKey: queryKeys.stats.team(workspaceId),
    fetchPage: (page, signal) => statsApi.team(workspaceId, page, signal),
    select: mergeTeam,
    staleTime: 30_000,
    refetchInterval: LIVE_MS,
  });
}

export function useCategoryStatsQuery(workspaceId: string) {
  return useAllPages({
    queryKey: queryKeys.stats.categories(workspaceId),
    fetchPage: (page, signal) => statsApi.categories(workspaceId, page, signal),
    select: mergeCategories,
    staleTime: 30_000,
    refetchInterval: LIVE_MS,
  });
}
