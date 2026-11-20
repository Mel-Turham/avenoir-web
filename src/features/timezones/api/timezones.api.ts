import { apiRequest } from "@/core/api/client";
import { endpoints } from "@/core/api/endpoints";
import type { TimezoneListQuery } from "@/core/api/endpoints/timezones.endpoints";

export const TIMEZONES_PAGE_SIZE = 20;

export const timezonesApi = {
  list: async (query: TimezoneListQuery, signal?: AbortSignal) => {
    const { timezones, pagination } = await apiRequest(
      endpoints.timezones.list,
      { query, signal },
    );
    return { timezones, pagination };
  },
};
