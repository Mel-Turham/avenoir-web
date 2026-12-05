"use client";

import {
  Archive02Icon,
  ArchiveArrowUpIcon,
  Calendar03Icon,
  CheckListIcon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  Mail01Icon,
  MailOpen01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ApiError } from "@/core/api/api-error";
import { NotificationAvatar } from "@/features/notifications/components/notification-avatar";
import { useNotificationActions } from "@/features/notifications/hooks/use-notification-actions";
import {
  notificationSentence,
  relativeDue,
  timeAgo,
} from "@/features/notifications/lib/notification-content";
import { useOpenNotification } from "@/features/notifications/lib/use-open-notification";
import type { AppNotification } from "@/features/notifications/types";
import { PRIORITY_BADGE } from "@/features/tasks/lib/task-meta";
import { TASK_PRIORITY_LABELS } from "@/features/tasks/types";
import { ROLE_LABELS } from "@/features/workspaces/lib/roles";
import { COLORS } from "@/lib/colors";
import { capitalize, fmt } from "@/lib/date";
import { cn } from "@/lib/utils";
import { useAppStore, useGetMember } from "@/store/app-store";

export function NotificationItem({
  notification,
  onOpened,
}: {
  notification: AppNotification;
  onOpened?: () => void;
}) {
  const { setNotificationRead, archiveNotification, respondToInvitation } =
    useNotificationActions();
  const workspaces = useAppStore((s) => s.workspaces);
  const getMember = useGetMember();
  const open = useOpenNotification();
  const actor = notification.actorId
    ? getMember(notification.actorId)
    : undefined;
  const workspace = workspaces.find((w) => w.id === notification.workspaceId);
  const unread = !notification.readAt;
  const archived = Boolean(notification.archivedAt);
  const { payload } = notification;
  const clickable =
    payload.kind !== "invitation" || payload.status === "accepted";

  function respond(accept: boolean) {
    if (payload.kind !== "invitation") return;
    const { workspaceName } = payload;
    respondToInvitation(notification.id, accept)
      .then(() => notifyResponse(accept, workspaceName))
      .catch((error) =>
        sileo.error({
          title: accept ? "Invitation non acceptée" : "Invitation non refusée",
          description: ApiError.from(error).message,
        }),
      );
  }

  function notifyResponse(accept: boolean, workspaceName: string) {
    if (accept) {
      sileo.success({
        title: "Invitation acceptée",
        description: `Vous avez rejoint ${workspaceName}.`,
      });
    } else {
      sileo.info({
        title: "Invitation refusée",
        description: workspaceName,
      });
    }
  }

  return (
    <article
      className={cn(
        "group/notif relative flex gap-3 border-b px-4 py-3.5 transition-colors",
        unread ? "bg-card" : "hover:bg-sidebar-accent",
      )}
    >
      {clickable && (
        <Button
          variant="ghost"
          onClick={() => {
            open(notification);
            onOpened?.();
          }}
          aria-label="Ouvrir la notification"
          className="absolute inset-0 h-auto rounded-none hover:bg-transparent dark:hover:bg-transparent"
        />
      )}
      <span
        aria-hidden="true"
        className={cn(
          "mt-4 size-2 shrink-0 rounded-full",
          unread ? "bg-primary" : "bg-transparent",
        )}
      />
      <NotificationAvatar notification={notification} actor={actor} />

      <div className="pointer-events-none relative flex min-w-0 flex-1 flex-col gap-2">
        <div className="min-w-0 pr-14">
          <p className="text-sm leading-snug text-muted-foreground">
            {notificationSentence(notification, actor, workspace?.name)}
          </p>
          <p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
            <span className="shrink-0 whitespace-nowrap">
              {timeAgo(notification.createdAt)}
            </span>
            {workspace && (
              <>
                <span aria-hidden="true">·</span>
                <span className="min-w-0 truncate">{workspace.name}</span>
              </>
            )}
          </p>
        </div>

        {payload.kind === "message" && (
          <p className="line-clamp-2 rounded-xl bg-muted/70 px-3 py-2 text-sm">
            {payload.preview}
          </p>
        )}

        {payload.kind === "task_assigned" && (
          <div className="flex items-center gap-3 rounded-xl border bg-card px-3 py-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-system-blue/12 text-system-blue-text">
              <HugeiconsIcon icon={CheckListIcon} className="size-4" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="truncate text-sm font-medium">
                {payload.taskTitle}
              </span>
              <span className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                <span
                  className={cn(
                    "rounded-full px-1.5 py-px text-[11px] font-medium",
                    PRIORITY_BADGE[payload.priority],
                  )}
                >
                  {TASK_PRIORITY_LABELS[payload.priority]}
                </span>
                {payload.dueAt && (
                  <span className="flex items-center gap-1">
                    <HugeiconsIcon icon={Calendar03Icon} className="size-3" />
                    {capitalize(fmt(new Date(payload.dueAt), "EEE d MMM"))}
                  </span>
                )}
              </span>
            </span>
          </div>
        )}

        {payload.kind === "task_reminder" && (
          <div className="flex w-fit items-center gap-2 rounded-xl border border-system-orange/25 bg-system-orange/8 px-3 py-2 text-xs font-medium text-system-orange-text">
            <HugeiconsIcon icon={Clock01Icon} className="size-4 shrink-0" />
            Échéance {relativeDue(payload.dueAt)}
            {payload.personal && (
              <span className="text-muted-foreground">· Personnelle</span>
            )}
          </div>
        )}

        {payload.kind === "task_completed" && (
          <div className="flex items-center gap-3 rounded-xl border bg-card px-3 py-2.5">
            <HugeiconsIcon
              icon={CheckmarkCircle02Icon}
              className="size-4 shrink-0 text-system-green-text"
            />
            <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground line-through decoration-1">
              {payload.taskTitle}
            </span>
          </div>
        )}

        {payload.kind === "member_joined" && (
          <span className="w-fit rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-muted-foreground">
            {ROLE_LABELS[payload.role]}
          </span>
        )}

        {payload.kind === "invitation" && (
          <div className="flex flex-col gap-3 rounded-xl border bg-card p-3">
            <span className="flex items-center gap-2.5">
              <span
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-lg text-sm font-semibold text-white",
                  COLORS[payload.workspaceColor].dot,
                )}
              >
                {payload.workspaceName.charAt(0).toUpperCase()}
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-medium">
                  {payload.workspaceName}
                </span>
                <span className="text-xs text-muted-foreground">
                  Rôle : {ROLE_LABELS[payload.role]}
                </span>
              </span>
            </span>
            {payload.status === "pending" ? (
              <span className="pointer-events-auto flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => respond(false)}
                >
                  Refuser
                </Button>
                <Button
                  size="sm"
                  className="flex-1"
                  onClick={() => respond(true)}
                >
                  Accepter
                </Button>
              </span>
            ) : (
              <span
                className={cn(
                  "text-xs font-medium",
                  payload.status === "accepted"
                    ? "text-system-green-text"
                    : "text-muted-foreground",
                )}
              >
                {payload.status === "accepted"
                  ? "Invitation acceptée · cliquez pour ouvrir l’espace"
                  : "Invitation refusée"}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="absolute top-2 right-2 z-10 flex gap-0.5 opacity-0 transition-opacity group-hover/notif:opacity-100 focus-within:opacity-100 pointer-coarse:opacity-100">
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="ghost"
                size="icon-xs"
                className="text-muted-foreground"
                onClick={() => setNotificationRead(notification.id, unread)}
                aria-label={
                  unread ? "Marquer comme lue" : "Marquer comme non lue"
                }
              />
            }
          >
            <HugeiconsIcon icon={unread ? MailOpen01Icon : Mail01Icon} />
          </TooltipTrigger>
          <TooltipContent>
            {unread ? "Marquer comme lue" : "Marquer comme non lue"}
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="ghost"
                size="icon-xs"
                className="text-muted-foreground"
                onClick={() => archiveNotification(notification.id, !archived)}
                aria-label={archived ? "Désarchiver" : "Archiver"}
              />
            }
          >
            <HugeiconsIcon
              icon={archived ? ArchiveArrowUpIcon : Archive02Icon}
            />
          </TooltipTrigger>
          <TooltipContent>
            {archived ? "Désarchiver" : "Archiver"}
          </TooltipContent>
        </Tooltip>
      </div>
    </article>
  );
}
