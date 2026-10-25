export type EventStatus = "confirmed" | "tentative" | "cancelled";

export type CalendarEvent = {
  id: string;
  title: string;
  description?: string;
  location?: string;
  start: Date;
  end: Date;
  allDay: boolean;
  categoryId: string;
  attendeeIds: string[];
  status: EventStatus;
};

export type CalendarView = "day" | "week" | "month";
