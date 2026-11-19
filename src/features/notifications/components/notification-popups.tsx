"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useRef } from "react";
import { sileo } from "sileo";
import { createIncomingNotifications } from "@/features/notifications/mock";
import {
  KIND_META,
  notificationSentence,
} from "@/features/notifications/lib/notification-content";
import {
  playNotificationSound,
  unlockNotificationSound,
} from "@/features/notifications/lib/notification-sound";
import { useOpenNotification } from "@/features/notifications/lib/use-open-notification";
import type { AppNotification } from "@/features/notifications/types";
import { MemberAvatar } from "@/features/team/components/member-avatar";
import type { Member } from "@/features/team/types";
import { useAppStore } from "@/store/app-store";

let demoScheduled = false;

function PopupBody({
  notification,
  actor,
  workspaceName,
}: {
  notification: AppNotification;
  actor?: Member;
  workspaceName?: string;
}) {
  const { payload } = notification;
  return (
    <span className="flex items-start gap-2.5 text-left">
      {actor && <MemberAvatar member={actor} size="default" />}
      <span className="flex min-w-0 flex-col gap-1">
        <span className="text-sm leading-snug">
          {notificationSentence(notification, actor, workspaceName)}
        </span>
        {payload.kind === "message" && (
          <span className="line-clamp-2 text-xs opacity-80">« {payload.preview} »</span>
        )}
      </span>
    </span>
  );
}

const ACTION_LABEL: Record<AppNotification["payload"]["kind"], string> = {
  invitation: "Voir",
  member_joined: "Voir l’équipe",
  task_reminder: "Ouvrir",
  message: "Répondre",
  task_assigned: "Ouvrir",
  task_completed: "Voir",
};

export function NotificationPopups({ onOpenPanel }: { onOpenPanel: () => void }) {
  const {
    notifications,
    workspaces,
    activeWorkspace,
    tasks,
    getMember,
    pushNotification,
  } = useAppStore();
  const open = useOpenNotification();
  const seenRef = useRef<Set<string> | null>(null);
  const openRef = useRef(open);
  const panelRef = useRef(onOpenPanel);

  useEffect(() => {
    openRef.current = open;
    panelRef.current = onOpenPanel;
  });

  useEffect(() => {
    const events = ["pointerdown", "keydown", "touchstart"] as const;
    const unlock = () => {
      if (!unlockNotificationSound()) return;
      for (const event of events) window.removeEventListener(event, unlock);
    };
    for (const event of events) {
      window.addEventListener(event, unlock, { passive: true });
    }
    return () => {
      for (const event of events) window.removeEventListener(event, unlock);
    };
  }, []);

  useEffect(() => {
    if (!seenRef.current) {
      seenRef.current = new Set(notifications.map((n) => n.id));
      return;
    }
    for (const notification of notifications) {
      if (seenRef.current.has(notification.id)) continue;
      seenRef.current.add(notification.id);
      if (notification.readAt || notification.archivedAt) continue;
      const actor = notification.actorId ? getMember(notification.actorId) : undefined;
      const workspaceName = workspaces.find(
        (w) => w.id === notification.workspaceId,
      )?.name;
      const meta = KIND_META[notification.payload.kind];
      playNotificationSound();
      sileo.show({
        title: meta.label,
        description: (
          <PopupBody
            notification={notification}
            actor={actor}
            workspaceName={workspaceName}
          />
        ),
        icon: <HugeiconsIcon icon={meta.icon} className="size-3.5" />,
        fill:
          getComputedStyle(document.documentElement)
            .getPropertyValue("--card")
            .trim() || undefined,
        styles: {
          title: meta.toast.title,
          badge: meta.toast.badge,
          button: meta.toast.button,
          description: "text-left! text-muted-foreground!",
        },
        duration: 7000,
        button: {
          title: ACTION_LABEL[notification.payload.kind],
          onClick: () =>
            notification.payload.kind === "invitation"
              ? panelRef.current()
              : openRef.current(notification),
        },
      });
    }
  }, [notifications, getMember, workspaces]);

  const workspaceId = activeWorkspace.id;
  const tasksRef = useRef(tasks);
  const pushRef = useRef(pushNotification);
  useEffect(() => {
    tasksRef.current = tasks;
    pushRef.current = pushNotification;
  });

  useEffect(() => {
    if (demoScheduled) return;
    demoScheduled = true;
    const timers = createIncomingNotifications(
      new Date(),
      workspaceId,
      tasksRef.current,
    ).map(
      ({ delay, notification }) =>
        window.setTimeout(() => pushRef.current(notification), delay),
    );
    return () => {
      for (const timer of timers) window.clearTimeout(timer);
      demoScheduled = false;
    };
  }, [workspaceId]);

  return null;
}
