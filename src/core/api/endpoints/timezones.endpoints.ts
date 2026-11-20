import { API_ROUTES } from "@/core/api/api-routes";
import { endpoint } from "@/core/api/endpoint";
import type {
  ApiSuccess,
  Paginated,
  PaginationQuery,
} from "@/shared/types/api";
import type { Timezone } from "@/shared/types/timezone";

export type TimezoneListQuery = PaginationQuery & { search?: string };

export type TimezonesResponse = ApiSuccess<
  Paginated<{ timezones: Timezone[] }>
>;

export const timezonesEndpoints = {
  list: endpoint<TimezonesResponse, never, never, TimezoneListQuery>()(
    "get",
    API_ROUTES.timezones.list,
    { auth: false },
  ),
};
