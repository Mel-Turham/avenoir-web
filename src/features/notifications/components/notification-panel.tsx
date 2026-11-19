"use client";

import {
  Cancel01Icon,
  CheckmarkCircle02Icon,
  Notification03Icon,
  VolumeHighIcon,
  VolumeOffIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { NotificationItem } from "@/features/notifications/components/notification-item";
import { dayGroup } from "@/features/notifications/lib/notification-content";
import {
  isNotificationSoundEnabled,
  playNotificationSound,
  setNotificationSoundEnabled,
  unlockNotificationSound,
} from "@/features/notifications/lib/notification-sound";
import type {
  AppNotification,
  NotificationFilter,
} from "@/features/notifications/types";
import { useAppStore } from "@/store/app-store";

const FILTERS: { id: NotificationFilter; label: string }[] = [
  { id: "all", label: "Toutes" },
  { id: "unread", label: "Non lues" },
  { id: "archived", label: "Archivées" },
];

const EMPTY: Record<NotificationFilter, { title: string; text: string }> = {
  all: {
    title: "Aucune notification",
    text: "Les invitations, messages et tâches qui vous concernent apparaîtront ici.",
  },
  unread: {
    title: "Vous êtes à jour",
    text: "Toutes vos notifications ont été lues.",
  },
  archived: {
    title: "Aucune archive",
    text: "Les notifications archivées sont rangées ici.",
  },
};

export function NotificationPanel({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { notifications, markAllNotificationsRead } = useAppStore();
  const [filter, setFilter] = useState<NotificationFilter>("all");
  const [sound, setSound] = useState(true);

  useEffect(() => {
    if (open) setSound(isNotificationSoundEnabled());
  }, [open]);

  function toggleSound() {
    const next = !sound;
    setSound(next);
    setNotificationSoundEnabled(next);
    if (next) {
      unlockNotificationSound();
      window.setTimeout(playNotificationSound, 60);
    }
  }

  const active = notifications.filter((n) => !n.archivedAt);
  const counts: Record<NotificationFilter, number> = {
    all: active.length,
    unread: active.filter((n) => !n.readAt).length,
    archived: notifications.length - active.length,
  };
  const visible = [...notifications]
    .filter((n) =>
      filter === "archived"
        ? n.archivedAt
        : !n.archivedAt && (filter === "all" || !n.readAt),
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const groups: { label: string; items: AppNotification[] }[] = [];
  for (const notification of visible) {
    const label = dayGroup(notification.createdAt);
    const group = groups.at(-1);
    if (group?.label === label) group.items.push(notification);
    else groups.push({ label, items: [notification] });
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="left"
        showCloseButton={false}
        className="w-full gap-0 p-0 sm:max-w-md"
      >
        <header className="flex items-center gap-2 px-4 pt-4 pb-3">
          <div className="min-w-0 flex-1">
            <SheetTitle className="text-base font-semibold">Notifications</SheetTitle>
            <SheetDescription className="text-xs">
              {counts.unread === 0
                ? "Tout est lu"
                : `${counts.unread} non lue${counts.unread > 1 ? "s" : ""}`}
            </SheetDescription>
          </div>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={toggleSound}
                  aria-pressed={sound}
                  aria-label={
                    sound
                      ? "Couper le son des notifications"
                      : "Activer le son des notifications"
                  }
                  className="text-muted-foreground"
                />
              }
            >
              <HugeiconsIcon icon={sound ? VolumeHighIcon : VolumeOffIcon} />
            </TooltipTrigger>
            <TooltipContent>{sound ? "Son activé" : "Son coupé"}</TooltipContent>
          </Tooltip>
          <Button
            variant="ghost"
            size="sm"
            disabled={counts.unread === 0}
            onClick={markAllNotificationsRead}
            className="text-muted-foreground"
          >
            <HugeiconsIcon icon={CheckmarkCircle02Icon} />
            Tout marquer comme lu
          </Button>
          <SheetClose
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Fermer les notifications"
              />
            }
          >
            <HugeiconsIcon icon={Cancel01Icon} />
          </SheetClose>
        </header>

        <div className="px-4 pb-3">
          <Tabs
            value={filter}
            onValueChange={(value) => setFilter(value as NotificationFilter)}
          >
            <TabsList className="w-full">
              {FILTERS.map((item) => (
                <TabsTrigger key={item.id} value={item.id} className="group/tab">
                  {item.label}
                  {counts[item.id] > 0 && (
                    <span className="rounded-md bg-foreground/6 px-1.5 text-xs text-muted-foreground tabular-nums group-data-active/tab:text-foreground">
                      {counts[item.id]}
                    </span>
                  )}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto border-t px-2 pb-4 [scrollbar-width:thin]">
          {groups.length === 0 ? (
            <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <HugeiconsIcon icon={Notification03Icon} className="size-5" />
              </span>
              <p className="text-sm font-medium">{EMPTY[filter].title}</p>
              <p className="max-w-xs text-sm text-muted-foreground">
                {EMPTY[filter].text}
              </p>
            </div>
          ) : (
            groups.map((group) => (
              <section key={group.label} className="pt-3">
                <h3 className="px-3 pb-1.5 text-xs font-medium text-muted-foreground">
                  {group.label}
                </h3>
                <div className="flex flex-col gap-1">
                  {group.items.map((notification) => (
                    <NotificationItem
                      key={notification.id}
                      notification={notification}
                      onOpened={() => onOpenChange(false)}
                    />
                  ))}
                </div>
              </section>
            ))
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
