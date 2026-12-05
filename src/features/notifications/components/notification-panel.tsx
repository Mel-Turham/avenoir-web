"use client";

import {
  Cancel01Icon,
  CheckmarkCircle02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { NotificationItem } from "@/features/notifications/components/notification-item";
import { useNotificationActions } from "@/features/notifications/hooks/use-notification-actions";
import { dayGroup } from "@/features/notifications/lib/notification-content";
import type {
  AppNotification,
  NotificationFilter,
} from "@/features/notifications/types";
import { ReceivedInvitations } from "@/features/team/components/received-invitations";
import { useReceivedInvitations } from "@/features/team/hooks/use-invitations";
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
  const { markAllNotificationsRead } = useNotificationActions();
  const notifications = useAppStore((s) => s.notifications);
  const [filter, setFilter] = useState<NotificationFilter>("all");
  const notifiedInvitations = new Set(
    notifications.flatMap((n) =>
      n.payload.kind === "invitation" ? [n.payload.invitationId] : [],
    ),
  );
  const receivedCount =
    useReceivedInvitations().data?.filter((i) => !notifiedInvitations.has(i.id))
      .length ?? 0;
  const showReceived = filter !== "archived" && receivedCount > 0;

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
        className="gap-0 bg-sidebar p-0 text-sidebar-foreground data-[side=left]:w-full data-[side=left]:max-w-none sm:data-[side=left]:w-md sm:data-[side=left]:max-w-md"
      >
        <header className="flex items-center gap-1 px-4 pt-4 pb-3 sm:gap-2">
          <div className="min-w-0 flex-1">
            <SheetTitle className="text-base font-semibold">
              Notifications
            </SheetTitle>
            <SheetDescription className="truncate text-xs">
              {counts.unread === 0
                ? "Tout est lu"
                : `${counts.unread} non lue${counts.unread > 1 ? "s" : ""}`}
            </SheetDescription>
          </div>
          <Button
            variant="ghost"
            size="sm"
            disabled={counts.unread === 0}
            onClick={markAllNotificationsRead}
            aria-label="Tout marquer comme lu"
            className="text-muted-foreground max-sm:size-7 max-sm:px-0"
          >
            <HugeiconsIcon icon={CheckmarkCircle02Icon} />
            <span className="hidden sm:inline">Tout marquer comme lu</span>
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
                <TabsTrigger
                  key={item.id}
                  value={item.id}
                  className="group/tab"
                >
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

        <div className="min-h-0 flex-1 overflow-y-auto border-t pb-4 [scrollbar-width:thin]">
          {showReceived && (
            <ReceivedInvitations exclude={notifiedInvitations} />
          )}
          {groups.length === 0 ? (
            showReceived ? null : (
              <EmptyState
                illustration="noNotifications"
                size="sm"
                className="py-12"
                title={EMPTY[filter].title}
                description={EMPTY[filter].text}
              />
            )
          ) : (
            groups.map((group) => (
              <section key={group.label} className="pt-3">
                <h3 className="border-b px-4 pb-2 text-xs font-medium text-muted-foreground">
                  {group.label}
                </h3>
                <div className="flex flex-col">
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
