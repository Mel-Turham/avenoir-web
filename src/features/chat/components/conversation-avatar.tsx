"use client";

import { otherMember } from "@/features/chat/lib/chat";
import type { Conversation } from "@/features/chat/types";
import { MemberAvatar, STATUS_DOT } from "@/features/team/components/member-avatar";
import { COLORS } from "@/lib/colors";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

const SIZES = {
  default: { tile: "size-10 text-base", avatar: "lg", dot: "size-3 ring-2" },
  xl: { tile: "size-16 text-2xl", avatar: "xl", dot: "size-4 ring-[3px]" },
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
  const { getMember } = useAppStore();
  const config = SIZES[size];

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

  const member = otherMember(conversation, getMember);
  if (!member) return null;

  return (
    <span className={cn("relative shrink-0", className)}>
      <MemberAvatar member={member} size={config.avatar} />
      <span
        className={cn(
          "absolute right-[14.6%] bottom-[14.6%] translate-x-1/2 translate-y-1/2 rounded-full ring-card",
          STATUS_DOT[member.status],
          config.dot,
        )}
      />
    </span>
  );
}
