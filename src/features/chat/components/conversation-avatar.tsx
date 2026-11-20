"use client";

import Image from "next/image";
import { otherMember } from "@/features/chat/lib/chat";
import { usePresence } from "@/features/chat/lib/presence-store";
import type { Conversation } from "@/features/chat/types";
import { MemberAvatar } from "@/features/team/components/member-avatar";
import { useCurrentUserId } from "@/features/users/hooks/use-me";
import { COLORS } from "@/lib/colors";
import { cn } from "@/lib/utils";
import { useGetMember } from "@/store/app-store";

const SIZES = {
  default: {
    tile: "size-10 text-base",
    avatar: "lg",
    dot: "size-3 ring-2",
    px: 40,
  },
  xl: {
    tile: "size-16 text-2xl",
    avatar: "xl",
    dot: "size-4 ring-[3px]",
    px: 64,
  },
} as const;

export function ConversationAvatar({
  conversation,
  size = "default",
  className,
}: {
  conversation: Conversation;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const getMember = useGetMember();
  const meId = useCurrentUserId();
  const config = SIZES[size];

  if (conversation.kind === "group" && conversation.image) {
    return (
      <Image
        src={conversation.image}
        alt=""
        width={config.px}
        height={config.px}
        unoptimized
        className={cn(
          "shrink-0 rounded-full bg-muted object-cover",
          config.tile,
          className,
        )}
      />
    );
  }

  if (conversation.kind === "group") {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "flex shrink-0 items-center justify-center rounded-full font-semibold text-white",
          COLORS[conversation.color ?? "blue"].dot,
          config.tile,
          className,
        )}
      >
        {(conversation.name ?? "G").charAt(0).toUpperCase()}
      </span>
    );
  }

  const member = otherMember(conversation, getMember, meId);
  if (!member) return null;

  return (
    <span className={cn("relative shrink-0", className)}>
      <MemberAvatar member={member} size={config.avatar} />
      <OnlineDot userId={member.id} className={config.dot} />
    </span>
  );
}

function OnlineDot({
  userId,
  className,
}: {
  userId: string;
  className: string;
}) {
  const { online } = usePresence(userId);
  if (!online) return null;
  return (
    <span
      role="img"
      aria-label="En ligne"
      className={cn(
        "absolute right-[14.6%] bottom-[14.6%] translate-x-1/2 translate-y-1/2 rounded-full bg-system-green ring-card animate-in fade-in-0 zoom-in-50 duration-200",
        className,
      )}
    />
  );
}
