import type { CalendarView } from "@/features/calendar/types";
import type { TimeFormat } from "@/lib/date";

export type AccentColor =
  | "blue"
  | "purple"
  | "pink"
  | "orange"
  | "green"
  | "cyan";

export type Settings = {
  name: string;
  email: string;
  timezone: string;
  accentColor: AccentColor;
  weekStartsOn: 0 | 1;
  weekendDays: number[];
  defaultView: CalendarView;
  dayStartHour: number;
  defaultEventMinutes: number;
  timeFormat: TimeFormat;
  showWeekends: boolean;
  notifyEmail: boolean;
  notifyPush: boolean;
  reminderMinutes: number;
};
