export type UserColor =
  | "blue"
  | "purple"
  | "green"
  | "yellow"
  | "orange"
  | "pink"
  | "cyan"
  | "gray";

export type UserStatus = "available" | "busy" | "away";

export type User = {
  id: string;
  email: string;
  emailVerified: boolean;
  name: string | null;
  username: string | null;
  userAvatar: string | null;
  initials: string;
  phone: string | null;
  location: string | null;
  color: UserColor;
  status: UserStatus;
  workHours: [number, number];
  timezone: string;
  hasPassword: boolean;
  hasGoogle: boolean;
  createdAt: string;
  updatedAt: string;
};

export type AccentColor =
  | "blue"
  | "purple"
  | "pink"
  | "orange"
  | "green"
  | "cyan";

export type CalendarView = "day" | "week" | "month";

export type TimeFormat = "24h" | "12h";

export type UserSettings = {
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
