import { addDays, startOfWeek } from "date-fns";
import type { CalendarEvent } from "@/features/calendar/types";
import { useTeamStatsQuery } from "@/features/dashboard/hooks/use-stats";
import { useSettings } from "@/features/settings/hooks/use-settings";
import type { Member, MemberStatus } from "@/features/team/types";
import { useNow } from "@/hooks/use-now";
import { useAppStore, useMembers } from "@/store/app-store";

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

const emptyStats = (member: Member): MemberStats => ({
  status: member.status,
  activity: null,
  weekEvents: 0,
  weekMinutes: 0,
  load: 0,
  openTasks: 0,
  totalTasks: 0,
  nextEvent: null,
  dailyMinutes: [0, 0, 0, 0, 0, 0, 0],
});

const localWeek = (now: Date, weekStartsOn: 0 | 1) => {
  const start = startOfWeek(now, { weekStartsOn });
  return Array.from({ length: 7 }, (_, index) => addDays(start, index));
};

export function useTeamStats() {
  const members = useMembers();
  const settings = useSettings();
  const now = useNow();
  const workspaceId = useAppStore((s) => s.activeWorkspaceId);
  const { data } = useTeamStatsQuery(workspaceId);
  const byMember = new Map(data?.stats.map((s) => [s.memberId, s]));

  return {
    members,
    statsOf: (member: Member) => byMember.get(member.id) ?? emptyStats(member),
    weekDays: data?.weekDays.length
      ? data.weekDays
      : localWeek(now, settings.weekStartsOn),
    now,
  };
}

export function loadTone(load: number) {
  if (load >= 85) return "bg-system-red";
  if (load >= 60) return "bg-system-orange";
  return "bg-system-green";
}
