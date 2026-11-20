import { addDays, startOfWeek } from "date-fns";
import type { CalendarEvent } from "@/features/calendar/types";
import type { Category } from "@/features/categories/types";
import { useCategoryStatsQuery } from "@/features/dashboard/hooks/use-stats";
import { useSettings } from "@/features/settings/hooks/use-settings";
import { useNow } from "@/hooks/use-now";
import { selectCategories, useAppStore } from "@/store/app-store";

export type CategoryStats = {
  upcoming: number;
  weekEvents: number;
  weekMinutes: number;
  share: number;
  openTasks: number;
  totalTasks: number;
  nextEvent: CalendarEvent | null;
  dailyMinutes: number[];
  peopleIds: string[];
};

const EMPTY_STATS: CategoryStats = {
  upcoming: 0,
  weekEvents: 0,
  weekMinutes: 0,
  share: 0,
  openTasks: 0,
  totalTasks: 0,
  nextEvent: null,
  dailyMinutes: [0, 0, 0, 0, 0, 0, 0],
  peopleIds: [],
};

export function useCategoryStats() {
  const categories = useAppStore(selectCategories);
  const workspaceId = useAppStore((s) => s.activeWorkspaceId);
  const settings = useSettings();
  const now = useNow();
  const { data } = useCategoryStatsQuery(workspaceId);
  const byCategory = new Map(data?.stats.map((s) => [s.categoryId, s]));

  const statsOf = (category: Category) =>
    byCategory.get(category.id) ?? EMPTY_STATS;

  const start = startOfWeek(now, { weekStartsOn: settings.weekStartsOn });
  const weekDays = data?.weekDays.length
    ? data.weekDays
    : Array.from({ length: 7 }, (_, index) => addDays(start, index));

  return {
    categories,
    statsOf,
    totalMinutes: data?.totalMinutes ?? 0,
    weekDays,
    now,
  };
}
