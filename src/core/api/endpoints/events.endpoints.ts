import { API_ROUTES } from "@/core/api/api-routes";
import { endpoint } from "@/core/api/endpoint";
import type { WorkspaceParams } from "@/core/api/endpoints/workspaces.endpoints";
import { buildPath } from "@/core/api/path";
import type {
  ApiSuccess,
  Paginated,
  PaginationQuery,
} from "@/shared/types/api";
import type { ApiEvent, EventStatus } from "@/shared/types/event";

export type EventParams = WorkspaceParams & { eventId: string };

export type EventListQuery = PaginationQuery & {
  from?: string;
  to?: string;
  attendeeId?: string;
  categoryId?: string;
  status?: EventStatus;
  q?: string;
};

type EventWritable = {
  title: string;
  description: string | null;
  location: string | null;
  start: string;
  end: string;
  allDay: boolean;
  categoryId: string;
  attendeeIds: string[];
  status: EventStatus;
};

export type CreateEventInput = Pick<EventWritable, "title" | "start" | "end"> &
  Partial<Omit<EventWritable, "title" | "start" | "end">>;
export type UpdateEventInput = Partial<EventWritable>;

export type EventResponse = ApiSuccess<{ event: ApiEvent }>;
export type EventsResponse = ApiSuccess<Paginated<{ events: ApiEvent[] }>>;

const list = (params: WorkspaceParams) =>
  buildPath(API_ROUTES.events.list, params);
const detail = (params: EventParams) =>
  buildPath(API_ROUTES.events.detail, params);

export const eventsEndpoints = {
  list: endpoint<EventsResponse, never, WorkspaceParams, EventListQuery>()(
    "get",
    list,
  ),
  create: endpoint<EventResponse, CreateEventInput, WorkspaceParams>()(
    "post",
    list,
  ),
  update: endpoint<EventResponse, UpdateEventInput, EventParams>()(
    "patch",
    detail,
  ),
  remove: endpoint<void, never, EventParams>()("delete", detail),
};
