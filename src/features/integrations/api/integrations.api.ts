import { apiRequest } from "@/core/api/client";
import { endpoints } from "@/core/api/endpoints";
import type { CalendarProvider } from "@/shared/types/integration";

export const integrationsApi = {
  status: async (signal?: AbortSignal) => {
    const { google, outlook } = await apiRequest(
      endpoints.integrations.status,
      { signal },
    );
    return { google, outlook };
  },
  connect: async (provider: CalendarProvider) =>
    (await apiRequest(endpoints.integrations[provider].connect)).url,
  updateCalendars: async ({
    provider,
    calendars,
  }: {
    provider: CalendarProvider;
    calendars: { id: string; selected: boolean }[];
  }) => {
    const { google, outlook } = await apiRequest(
      endpoints.integrations[provider].updateCalendars,
      { body: { calendars } },
    );
    return { google, outlook };
  },
  sync: (provider: CalendarProvider) =>
    apiRequest(endpoints.integrations[provider].sync),
  disconnect: ({
    provider,
    removeCalendar,
  }: {
    provider: CalendarProvider;
    removeCalendar: boolean;
  }) =>
    apiRequest(endpoints.integrations[provider].disconnect, {
      query: { removeCalendar },
    }),
};
