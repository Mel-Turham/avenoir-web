import { API_ROUTES } from "@/core/api/api-routes";
import { endpoint } from "@/core/api/endpoint";
import type { ApiSuccess } from "@/shared/types/api";
import type {
  CalendarProvider,
  IntegrationsStatus,
} from "@/shared/types/integration";

export type CalendarSelectionInput = {
  calendars: { id: string; selected: boolean }[];
};
export type DisconnectQuery = { removeCalendar?: boolean };

export type IntegrationsResponse = ApiSuccess<IntegrationsStatus>;
export type ConnectResponse = ApiSuccess<{ url: string }>;
export type SyncResponse = ApiSuccess<{ started: boolean }>;

const ROUTES = {
  google: {
    connect: API_ROUTES.integrations.googleConnect,
    calendars: API_ROUTES.integrations.googleCalendars,
    sync: API_ROUTES.integrations.googleSync,
    base: API_ROUTES.integrations.google,
  },
  outlook: {
    connect: API_ROUTES.integrations.outlookCalendarConnect,
    calendars: API_ROUTES.integrations.outlookCalendars,
    sync: API_ROUTES.integrations.outlookSync,
    base: API_ROUTES.integrations.outlookCalendar,
  },
} as const;

const calendarEndpoints = (provider: CalendarProvider) => ({
  connect: endpoint<ConnectResponse>()("post", ROUTES[provider].connect),
  updateCalendars: endpoint<IntegrationsResponse, CalendarSelectionInput>()(
    "patch",
    ROUTES[provider].calendars,
  ),
  sync: endpoint<SyncResponse>()("post", ROUTES[provider].sync),
  disconnect: endpoint<void, never, never, DisconnectQuery>()(
    "delete",
    ROUTES[provider].base,
  ),
});

export const integrationsEndpoints = {
  status: endpoint<IntegrationsResponse>()(
    "get",
    API_ROUTES.integrations.status,
  ),
  google: calendarEndpoints("google"),
  outlook: calendarEndpoints("outlook"),
};
