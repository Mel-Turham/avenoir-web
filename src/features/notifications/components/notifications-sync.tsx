"use client";

import { useQueries, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo } from "react";
import { queryKeys } from "@/core/query/query-keys";
import { useSocket, useSocketEvent } from "@/core/realtime/realtime-provider";
import { isConversationOpen } from "@/features/chat/lib/open-conversation";
import {
  fromApiNotification,
  notificationsApi,
} from "@/features/notifications/api/notifications.api";
import { useAppActions } from "@/store/app-store";

const FILTERS = ["all", "archived"] as const;

export function NotificationsSync() {
  const { notificationsChanged } = useAppActions();
  const queryClient = useQueryClient();
  const socket = useSocket();

  const results = useQueries({
    queries: FILTERS.map((filter) => ({
      queryKey: queryKeys.notifications.list(filter),
      queryFn: ({ signal }: { signal: AbortSignal }) =>
        notificationsApi.list(filter, signal),
      staleTime: 60_000,
    })),
  });
  const active = results[0]?.data;
  const archived = results[1]?.data;

  const merged = useMemo(
    () =>
      active && archived
        ? [...active.notifications, ...archived.notifications]
        : null,
    [active, archived],
  );

  useEffect(() => {
    if (merged) {
      notificationsChanged({
        type: "notifications/sync",
        notifications: merged,
      });
    }
  }, [merged, notificationsChanged]);

  useEffect(() => {
    const onReconnect = () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
    socket.io.on("reconnect", onReconnect);
    return () => {
      socket.io.off("reconnect", onReconnect);
    };
  }, [socket, queryClient]);

  const upsert = (payload: Parameters<typeof fromApiNotification>[0]) => {
    const notification = fromApiNotification(payload);
    const { payload: content } = notification;
    const seen =
      content.kind === "message" &&
      !notification.readAt &&
      isConversationOpen(content.conversationId);
    notificationsChanged({
      type: "notifications/upsert",
      notification: seen
        ? { ...notification, readAt: new Date().toISOString() }
        : notification,
    });
    if (seen) {
      notificationsApi
        .update(notification.id, { read: true })
        .catch(() => undefined);
    }
    if (content.kind === "invitation") {
      queryClient.invalidateQueries({ queryKey: queryKeys.invitations.all });
    }
  };

  useSocketEvent("notification:new", upsert);
  useSocketEvent("notification:updated", upsert);
  useSocketEvent("notification:deleted", ({ id }) =>
    notificationsChanged({ type: "notifications/remove", id }),
  );
  useSocketEvent("notification:read-all", ({ ids, readAt }) =>
    notificationsChanged({ type: "notifications/readMany", ids, readAt }),
  );

  return null;
}
