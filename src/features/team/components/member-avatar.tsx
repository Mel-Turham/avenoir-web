import {
  type AvatarSize,
  UserAvatar,
  UserAvatarStack,
} from "@/components/user-avatar";
import type { Member, MemberStatus } from "@/features/team/types";
import { useAvatarOf } from "@/features/users/hooks/use-avatar-of";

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
  const avatarOf = useAvatarOf();
  return (
    <UserAvatar
      seed={member.id}
      name={member.name}
      src={avatarOf(member)}
      size={MEMBER_SIZES[size]}
      className={className}
    />
  );
}

export function MiniAvatarStack({
  members,
  max = 3,
  size = "xs",
  ringClassName = "ring-card",
}: {
  members: Member[];
  max?: number;
  size?: "xs" | "sm";
  ringClassName?: string;
}) {
  const avatarOf = useAvatarOf();
  return (
    <UserAvatarStack
      people={members.map((member) => ({
        id: member.id,
        name: member.name,
        src: avatarOf(member),
      }))}
      max={max}
      size={size}
      ringClassName={ringClassName}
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
