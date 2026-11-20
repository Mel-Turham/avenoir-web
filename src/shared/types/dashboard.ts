import type { ApiEvent } from "@/shared/types/event";
import type { ApiTask } from "@/shared/types/task";
import type { UserStatus } from "@/shared/types/user";

export type ApiWeek = { start: string; end: string; days: string[] };

export type ApiMemberStats = {
  memberId: string;
  status: UserStatus;
  activity: string | null;
  weekEvents: number;
  weekMinutes: number;
  load: number;
  openTasks: number;
  totalTasks: number;
  nextEvent: ApiEvent | null;
  dailyMinutes: number[];
};

export type ApiCategoryStats = {
  categoryId: string;
  upcoming: number;
  weekEvents: number;
  weekMinutes: number;
  share: number;
  openTasks: number;
  totalTasks: number;
  nextEvent: ApiEvent | null;
  dailyMinutes: number[];
  peopleIds: string[];
};

export type ApiDashboard = {
  today: {
    date: string;
    events: ApiEvent[];
    remaining: number;
    ongoingEventId: string | null;
    nextEventId: string | null;
  };
  week: ApiWeek;
  me: ApiMemberStats | null;
  tasks: {
    total: number;
    open: number;
    completed: number;
    completion: number;
    priority: ApiTask[];
  };
  team: { total: number; available: number; busy: number; away: number };
};
