import {
  type AvatarSize,
  UserAvatar,
  UserAvatarStack,
} from "@/components/user-avatar";
import type { Member, MemberStatus } from "@/features/team/types";

const MEMBER_SIZES: Record<"xs" | "sm" | "default" | "lg" | "xl", AvatarSize> =
  {
    xs: "xs",
    sm: "sm",
    default: "md",
    lg: "lg",
    xl: "xl",
  };

export function MemberAvatar({
  member,
  size = "default",
  className,
}: {
  member: Member;
  size?: keyof typeof MEMBER_SIZES;
  className?: string;
}) {
  return (
    <UserAvatar
      seed={member.id}
      name={member.name}
      size={MEMBER_SIZES[size]}
      className={className}
    />
  );
}

export function MiniAvatarStack({
  members,
  max = 3,
  size = "xs",
}: {
  members: Member[];
  max?: number;
  size?: "xs" | "sm";
}) {
  return (
    <UserAvatarStack
      people={members}
      max={max}
      size={size}
      ringClassName="ring-card"
    />
  );
}

export const STATUS_LABELS: Record<MemberStatus, string> = {
  available: "Disponible",
  busy: "Occupé·e",
  away: "Absent·e",
};

export const STATUS_DOT: Record<MemberStatus, string> = {
  available: "bg-system-green",
  busy: "bg-system-orange",
  away: "bg-muted-foreground/50",
};
