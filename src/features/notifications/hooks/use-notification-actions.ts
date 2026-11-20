"use client";

import { useQueryClient } from "@tanstack/react-query";
import { sileo } from "sileo";
import { ApiError } from "@/core/api/api-error";
import { queryKeys } from "@/core/query/query-keys";
import { notificationsApi } from "@/features/notifications/api/notifications.api";
import type { AppNotification } from "@/features/notifications/types";
import { receivedInvitationsApi } from "@/features/team/api/team.api";
import { useJoinedWorkspace } from "@/features/team/hooks/use-invitation-response";
import { useAppActions, useAppStoreApi } from "@/store/app-store";

export function useNotificationActions() {
  const store = useAppStoreApi();
  const { notificationsChanged, saveWorkspace } = useAppActions();
  const queryClient = useQueryClient();
  const joined = useJoinedWorkspace();

  const find = (id: string) =>
    store.getState().notifications.find((n) => n.id === id);

  const replace = (notification: AppNotification) =>
    notificationsChanged({ type: "notifications/upsert", notification });

  const refetch = () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });

  const fail = (title: string) => (error: unknown) => {
    sileo.error({ title, description: ApiError.from(error).message });
    refetch();
  };

  const update = (
    id: string,
    change: Partial<AppNotification>,
    body: { read?: boolean; archived?: boolean },
    title: string,
  ) => {
    const current = find(id);
    if (!current) return;
    replace({ ...current, ...change });
    notificationsApi.update(id, body).then(replace).catch(fail(title));
  };

  const setNotificationRead = (id: string, read = true) => {
    const current = find(id);
    if (!current || Boolean(current.readAt) === read) return;
    update(
      id,
      { readAt: read ? new Date().toISOString() : null },
      { read },
      "Notification non mise à jour",
    );
  };

  const archiveNotification = (id: string, archived = true) => {
    const now = new Date().toISOString();
    const current = find(id);
    update(
      id,
      { archivedAt: archived ? now : null, readAt: current?.readAt ?? now },
      { archived },
      "Notification non archivée",
    );
  };

  const markAllNotificationsRead = () => {
    const readAt = new Date().toISOString();
    const ids = store
      .getState()
      .notifications.filter((n) => !n.readAt && !n.archivedAt)
      .map((n) => n.id);
    notificationsChanged({ type: "notifications/readMany", ids, readAt });
    notificationsApi.readAll().catch(fail("Notifications non mises à jour"));
  };

  const respondToInvitation = async (id: string, accept: boolean) => {
    const notification = find(id);
    if (notification?.payload.kind !== "invitation") return;
    const { invitationId } = notification.payload;
    if (accept) {
      const workspace = await receivedInvitationsApi.accept(invitationId);
      joined(workspace);
      saveWorkspace(workspace);
    } else {
      await receivedInvitationsApi.decline(invitationId);
      queryClient.invalidateQueries({ queryKey: queryKeys.invitations.all });
    }
    refetch();
  };

  return {
    setNotificationRead,
    archiveNotification,
    markAllNotificationsRead,
    respondToInvitation,
  };
}
