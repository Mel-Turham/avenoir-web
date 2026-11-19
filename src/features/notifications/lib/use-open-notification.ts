"use client";

import { useRouter } from "next/navigation";
import type { AppNotification } from "@/features/notifications/types";
import { useAppStore } from "@/store/app-store";

export function useOpenNotification() {
  const router = useRouter();
  const {
    workspaces,
    activeWorkspace,
    switchWorkspace,
    setNotificationRead,
    focusConversation,
    openDetail,
  } = useAppStore();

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
