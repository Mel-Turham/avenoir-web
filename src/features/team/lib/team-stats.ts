import {
  addDays,
  endOfWeek,
  isSameDay,
  isWithinInterval,
  startOfWeek,
} from "date-fns";
import { eventMinutes, occursOn } from "@/features/calendar/lib/events";
import type { CalendarEvent } from "@/features/calendar/types";
import type { Member, MemberStatus } from "@/features/team/types";
import { useNow } from "@/hooks/use-now";
import { useAppStore } from "@/store/app-store";

export const WEEKLY_CAPACITY_MINUTES = 35 * 60;

export const STATUS_PILL: Record<MemberStatus, string> = {
  available: "bg-system-green/12 text-system-green-text",
  busy: "bg-system-orange/14 text-system-orange-text",
  away: "bg-secondary text-muted-foreground",
};

export type MemberStats = {
  status: MemberStatus;
  activity: string | null;
  weekEvents: number;
  weekMinutes: number;
  load: number;
  openTasks: number;
  totalTasks: number;
  nextEvent: CalendarEvent | null;
  dailyMinutes: number[];
};

export function useTeamStats() {
  const { members, events, tasks, settings } = useAppStore();
  const now = useNow();
  const week = {
    start: startOfWeek(now, { weekStartsOn: settings.weekStartsOn }),
    end: endOfWeek(now, { weekStartsOn: settings.weekStartsOn }),
  };

  const stats = new Map<string, MemberStats>();

  for (const member of members) {
    const mine = events.filter(
      (e) => e.attendeeIds.includes(member.id) && e.status !== "cancelled",
    );
    const weekEvents = mine.filter((e) => isWithinInterval(e.start, week));
    const weekMinutes = weekEvents.reduce((sum, e) => sum + eventMinutes(e), 0);
    const memberTasks = tasks.filter((t) => t.assigneeId === member.id);
    const dailyMinutes = Array.from({ length: 7 }, (_, index) => {
      const day = addDays(week.start, index);
      return weekEvents
        .filter((e) => isSameDay(e.start, day))
        .reduce((sum, e) => sum + eventMinutes(e), 0);
    });

    const onLeave = mine.some(
      (e) => e.allDay && e.categoryId === "cat-leave" && occursOn(e, now),
    );
    const current = mine.find(
      (e) => !e.allDay && e.start <= now && e.end > now,
    );
    const nextEvent =
      mine
        .filter((e) => !e.allDay && e.start > now)
        .sort((a, b) => a.start.getTime() - b.start.getTime())[0] ?? null;

    stats.set(member.id, {
      status: onLeave ? "away" : current ? "busy" : member.status,
      activity: onLeave ? "En congé" : current ? current.title : null,
      weekEvents: weekEvents.length,
      weekMinutes,
      load: Math.min(
        Math.round((weekMinutes / WEEKLY_CAPACITY_MINUTES) * 100),
        100,
      ),
      openTasks: memberTasks.filter((t) => t.status !== "done").length,
      totalTasks: memberTasks.length,
      nextEvent,
      dailyMinutes,
    });
  }

  const weekDays = Array.from({ length: 7 }, (_, index) =>
    addDays(week.start, index),
  );

  return {
    members,
    statsOf: (member: Member) => stats.get(member.id) as MemberStats,
    weekDays,
    now,
  };
}

export function loadTone(load: number) {
  if (load >= 85) return "bg-system-red";
  if (load >= 60) return "bg-system-orange";
  return "bg-system-green";
}
