import { apiRequest } from "@/core/api/client";
import { endpoints } from "@/core/api/endpoints";
import { fromApiEvent } from "@/features/calendar/api/event-mapper";
import type { CategoryStats } from "@/features/categories/lib/category-stats";
import { fromApiTask } from "@/features/tasks/api/task-mapper";
import type { MemberStats } from "@/features/team/lib/team-stats";
import type {
  ApiCategoryStats,
  ApiMemberStats,
  ApiWeek,
} from "@/shared/types/dashboard";

export const STATS_PAGE_SIZE = 100;

const dayOf = (value: string) => {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1);
};

export const weekDaysOf = (week: ApiWeek) => week.days.map(dayOf);

export const toMemberStats = (stats: ApiMemberStats): MemberStats => ({
  status: stats.status,
  activity: stats.activity,
  weekEvents: stats.weekEvents,
  weekMinutes: stats.weekMinutes,
  load: stats.load,
  openTasks: stats.openTasks,
  totalTasks: stats.totalTasks,
  nextEvent: stats.nextEvent ? fromApiEvent(stats.nextEvent) : null,
  dailyMinutes: stats.dailyMinutes,
});

export const toCategoryStats = (stats: ApiCategoryStats): CategoryStats => ({
  upcoming: stats.upcoming,
  weekEvents: stats.weekEvents,
  weekMinutes: stats.weekMinutes,
  share: stats.share,
  openTasks: stats.openTasks,
  totalTasks: stats.totalTasks,
  nextEvent: stats.nextEvent ? fromApiEvent(stats.nextEvent) : null,
  dailyMinutes: stats.dailyMinutes,
  peopleIds: stats.peopleIds,
});

export const statsApi = {
  dashboard: async (workspaceId: string, signal?: AbortSignal) => {
    const { dashboard } = await apiRequest(endpoints.stats.dashboard, {
      params: { workspaceId },
      signal,
    });
    return {
      today: dashboard.today.events.map(fromApiEvent),
      remaining: dashboard.today.remaining,
      weekDays: weekDaysOf(dashboard.week),
      me: dashboard.me ? toMemberStats(dashboard.me) : null,
      tasks: {
        total: dashboard.tasks.total,
        open: dashboard.tasks.open,
        completed: dashboard.tasks.completed,
        completion: dashboard.tasks.completion,
        priority: dashboard.tasks.priority.map(fromApiTask),
      },
      team: dashboard.team,
    };
  },
  team: async (workspaceId: string, page: number, signal?: AbortSignal) => {
    const { stats, week, pagination } = await apiRequest(endpoints.stats.team, {
      params: { workspaceId },
      query: { page, limit: STATS_PAGE_SIZE },
      signal,
    });
    return {
      stats: stats.map((s) => ({ memberId: s.memberId, ...toMemberStats(s) })),
      weekDays: weekDaysOf(week),
      pagination,
    };
  },
  categories: async (
    workspaceId: string,
    page: number,
    signal?: AbortSignal,
  ) => {
    const { categoryStats, totalMinutes, week, pagination } = await apiRequest(
      endpoints.stats.categories,
      {
        params: { workspaceId },
        query: { page, limit: STATS_PAGE_SIZE },
        signal,
      },
    );
    return {
      stats: categoryStats.map((s) => ({
        categoryId: s.categoryId,
        ...toCategoryStats(s),
      })),
      totalMinutes,
      weekDays: weekDaysOf(week),
      pagination,
    };
  },
};

export type DashboardData = Awaited<ReturnType<typeof statsApi.dashboard>>;
