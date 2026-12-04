export type IntegrationStatus = "active" | "error" | "revoked";

export type ExternalCalendar = {
  id: string;
  name: string;
  color: string | null;
  primary: boolean;
  selected: boolean;
};

export type CalendarProvider = "google" | "outlook";

export type CalendarIntegration = {
  available: boolean;
  connected: boolean;
  accountEmail?: string;
  status?: IntegrationStatus;
  lastSyncedAt?: string | null;
  lastError?: string | null;
  syncing?: boolean;
  exportCalendar?: { name: string } | null;
  connectedAt?: string;
  calendars?: ExternalCalendar[];
};

export type IntegrationsStatus = Record<CalendarProvider, CalendarIntegration>;
