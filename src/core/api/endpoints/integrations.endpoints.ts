import { API_ROUTES } from "@/core/api/api-routes";
import { endpoint } from "@/core/api/endpoint";
import type { ApiSuccess } from "@/shared/types/api";
import type { IntegrationsStatus } from "@/shared/types/integration";

export type CalendarSelectionInput = {
  calendars: { id: string; selected: boolean }[];
};
export type DisconnectQuery = { removeCalendar?: boolean };

export type IntegrationsResponse = ApiSuccess<IntegrationsStatus>;
export type ConnectResponse = ApiSuccess<{ url: string }>;
export type SyncResponse = ApiSuccess<{ started: boolean }>;

export const integrationsEndpoints = {
  status: endpoint<IntegrationsResponse>()(
    "get",
    API_ROUTES.integrations.status,
  ),
  connectGoogle: endpoint<ConnectResponse>()(
    "post",
    API_ROUTES.integrations.googleConnect,
  ),
  updateCalendars: endpoint<IntegrationsResponse, CalendarSelectionInput>()(
    "patch",
    API_ROUTES.integrations.googleCalendars,
  ),
  syncGoogle: endpoint<SyncResponse>()(
    "post",
    API_ROUTES.integrations.googleSync,
  ),
  disconnectGoogle: endpoint<void, never, never, DisconnectQuery>()(
    "delete",
    API_ROUTES.integrations.google,
  ),
};
