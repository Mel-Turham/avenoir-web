"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { KIND_META } from "@/features/notifications/lib/notification-content";
import type { AppNotification } from "@/features/notifications/types";
import { MemberAvatar } from "@/features/team/components/member-avatar";
import type { Member } from "@/features/team/types";
import { cn } from "@/lib/utils";

export function NotificationAvatar({
  notification,
  actor,
}: {
  notification: AppNotification;
  actor?: Member;
}) {
  const meta = KIND_META[notification.payload.kind];

  return (
    <span className="relative flex h-fit shrink-0 self-start">
      {actor ? (
        <MemberAvatar member={actor} size="lg" />
      ) : (
        <span
          className={cn(
            "flex size-10 items-center justify-center rounded-full",
            meta.badge,
          )}
        >
          <HugeiconsIcon icon={meta.icon} className="size-5" />
        </span>
      )}
      {actor && (
        <span
          className={cn(
            "absolute -right-1 -bottom-1 flex size-5 items-center justify-center rounded-full ring-2 ring-popover",
            meta.badge,
          )}
        >
          <HugeiconsIcon icon={meta.icon} className="size-3" />
        </span>
      )}
    </span>
  );
}
