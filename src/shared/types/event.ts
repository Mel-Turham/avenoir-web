export type EventStatus = "confirmed" | "tentative" | "cancelled";

export type EventSource = "avenoir" | "google" | "outlook";

export type ApiEvent = {
  id: string;
  title: string;
  description?: string;
  location?: string;
  start: string;
  end: string;
  allDay: boolean;
  categoryId: string;
  attendeeIds: string[];
  status: EventStatus;
  source?: EventSource;
  externalUrl?: string;
  createdById: string | null;
  canEdit: boolean;
  createdAt: string;
  updatedAt: string;
};
