import { apiRequest } from "@/core/api/client";
import { endpoints } from "@/core/api/endpoints";

export const integrationsApi = {
  status: async (signal?: AbortSignal) => {
    const { google } = await apiRequest(endpoints.integrations.status, {
      signal,
    });
    return { google };
  },
  connectGoogle: async () =>
    (await apiRequest(endpoints.integrations.connectGoogle)).url,
  updateCalendars: async (calendars: { id: string; selected: boolean }[]) => {
    const { google } = await apiRequest(
      endpoints.integrations.updateCalendars,
      { body: { calendars } },
    );
    return { google };
  },
  syncGoogle: () => apiRequest(endpoints.integrations.syncGoogle),
  disconnectGoogle: (removeCalendar: boolean) =>
    apiRequest(endpoints.integrations.disconnectGoogle, {
      query: { removeCalendar },
    }),
};
