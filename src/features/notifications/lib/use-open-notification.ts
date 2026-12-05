"use client";

import { useRouter } from "next/navigation";
import { useNotificationActions } from "@/features/notifications/hooks/use-notification-actions";
import type { AppNotification } from "@/features/notifications/types";
import {
  selectActiveWorkspace,
  useAppActions,
  useAppStore,
} from "@/store/app-store";

export function useOpenNotification() {
  const router = useRouter();
  const { switchWorkspace, focusConversation, openDetail } = useAppActions();
  const { setNotificationRead } = useNotificationActions();
  const workspaces = useAppStore((s) => s.workspaces);
  const activeWorkspace = useAppStore(selectActiveWorkspace);

  return (notification: AppNotification) => {
    setNotificationRead(notification.id);
    const { payload } = notification;
    if (payload.kind === "invitation") {
      if (payload.status === "accepted") {
        switchWorkspace(notification.workspaceId);
        router.push("/dashboard");
      }
      return;
    }
    const known = workspaces.some((w) => w.id === notification.workspaceId);
    if (known && notification.workspaceId !== activeWorkspace.id) {
      switchWorkspace(notification.workspaceId);
    }
    switch (payload.kind) {
      case "message":
      case "group_added":
        focusConversation(payload.conversationId);
        router.push("/chat");
        return;
      case "member_joined":
        router.push("/team");
        return;
      default:
        openDetail({ type: "task", id: payload.taskId });
    }
  };
}
