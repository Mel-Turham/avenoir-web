import { API_ROUTES } from "@/core/api/api-routes";
import { endpoint } from "@/core/api/endpoint";
import { buildPath } from "@/core/api/path";
import type { ApiSuccess } from "@/shared/types/api";
import type { ApiNotification } from "@/shared/types/realtime";

export type NotificationParams = { notificationId: string };
export type NotificationFilter = "all" | "unread" | "archived";
export type NotificationListQuery = {
  filter?: NotificationFilter;
  workspaceId?: string;
  before?: string;
  limit?: number;
};
export type UpdateNotificationInput = Partial<{
  read: boolean;
  archived: boolean;
}>;

export type NotificationsResponse = ApiSuccess<{
  notifications: ApiNotification[];
  counts: { all: number; unread: number; archived: number };
  nextCursor: string | null;
}>;
export type NotificationResponse = ApiSuccess<{
  notification: ApiNotification;
}>;
export type ReadAllResponse = ApiSuccess<{ updated: number; readAt: string }>;

const detail = (params: NotificationParams) =>
  buildPath(API_ROUTES.notifications.detail, params);

export const notificationsEndpoints = {
  list: endpoint<NotificationsResponse, never, never, NotificationListQuery>()(
    "get",
    API_ROUTES.notifications.list,
  ),
  update: endpoint<
    NotificationResponse,
    UpdateNotificationInput,
    NotificationParams
  >()("patch", detail),
  readAll: endpoint<ReadAllResponse, { workspaceId?: string }>()(
    "post",
    API_ROUTES.notifications.readAll,
  ),
};
