import type { Settings } from "@/features/settings/types";

export const defaultSettings: Settings = {
  name: "Mel Turham",
  email: "mel@avenoir.app",
  timezone: "Europe/Paris",
  accentColor: "blue",
  weekStartsOn: 1,
  weekendDays: [0, 6],
  defaultView: "week",
  dayStartHour: 7,
  defaultEventMinutes: 60,
  timeFormat: "24h",
  showWeekends: true,
  notifyEmail: true,
  notifyPush: false,
  reminderMinutes: 10,
};
