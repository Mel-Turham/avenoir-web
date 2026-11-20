import { apiRequest } from "@/core/api/client";
import { endpoints } from "@/core/api/endpoints";
import type {
  NotificationFilter,
  UpdateNotificationInput,
} from "@/core/api/endpoints/notifications.endpoints";
import type { AppNotification } from "@/features/notifications/types";
import type { ApiNotification } from "@/shared/types/realtime";

export const NOTIFICATIONS_PAGE_SIZE = 100;

export const fromApiNotification = (notification: ApiNotification) =>
  notification as AppNotification;

export const notificationsApi = {
  list: async (filter: NotificationFilter, signal?: AbortSignal) => {
    const { notifications, counts } = await apiRequest(
      endpoints.notifications.list,
      { query: { filter, limit: NOTIFICATIONS_PAGE_SIZE }, signal },
    );
    return { notifications: notifications.map(fromApiNotification), counts };
  },
  update: async (notificationId: string, body: UpdateNotificationInput) => {
    const { notification } = await apiRequest(endpoints.notifications.update, {
      params: { notificationId },
      body,
    });
    return fromApiNotification(notification);
  },
  readAll: () => apiRequest(endpoints.notifications.readAll, { body: {} }),
};
