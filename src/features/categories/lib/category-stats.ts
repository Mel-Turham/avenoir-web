import {
  addDays,
  endOfWeek,
  isSameDay,
  isWithinInterval,
  startOfWeek,
} from "date-fns";
import { eventMinutes } from "@/features/calendar/lib/events";
import type { CalendarEvent } from "@/features/calendar/types";
import type { Category } from "@/features/categories/types";
import { useNow } from "@/hooks/use-now";
import { useAppStore } from "@/store/app-store";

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

export function useCategoryStats() {
  const { categories, events, tasks, settings } = useAppStore();
  const now = useNow();
  const week = {
    start: startOfWeek(now, { weekStartsOn: settings.weekStartsOn }),
    end: endOfWeek(now, { weekStartsOn: settings.weekStartsOn }),
  };

  const active = events.filter((e) => e.status !== "cancelled");
  const minutesOf = (categoryId: string) =>
    active
      .filter(
        (e) => e.categoryId === categoryId && isWithinInterval(e.start, week),
      )
      .reduce((sum, e) => sum + eventMinutes(e), 0);

  const totalMinutes = categories.reduce((sum, c) => sum + minutesOf(c.id), 0);
  const stats = new Map<string, CategoryStats>();

  for (const category of categories) {
    const mine = active.filter((e) => e.categoryId === category.id);
    const weekEvents = mine.filter((e) => isWithinInterval(e.start, week));
    const weekMinutes = minutesOf(category.id);
    const categoryTasks = tasks.filter((t) => t.categoryId === category.id);
    const dailyMinutes = Array.from({ length: 7 }, (_, index) => {
      const day = addDays(week.start, index);
      return weekEvents
        .filter((e) => isSameDay(e.start, day))
        .reduce((sum, e) => sum + eventMinutes(e), 0);
    });
    const peopleIds = [...new Set(weekEvents.flatMap((e) => e.attendeeIds))];

    stats.set(category.id, {
      upcoming: mine.filter((e) => e.end > now).length,
      weekEvents: weekEvents.length,
      weekMinutes,
      share: totalMinutes ? Math.round((weekMinutes / totalMinutes) * 100) : 0,
      openTasks: categoryTasks.filter((t) => t.status !== "done").length,
      totalTasks: categoryTasks.length,
      nextEvent:
        mine
          .filter((e) => e.start > now)
          .sort((a, b) => a.start.getTime() - b.start.getTime())[0] ?? null,
      dailyMinutes,
      peopleIds,
    });
  }

  const statsOf = (category: Category) =>
    stats.get(category.id) as CategoryStats;

  const weekDays = Array.from({ length: 7 }, (_, index) =>
    addDays(week.start, index),
  );

  return { categories, statsOf, totalMinutes, weekDays, now };
}
