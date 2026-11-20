import { type AvatarSize, UserAvatar } from "@/components/user-avatar";
import { displayName } from "@/features/users/lib/display-name";
import type { User } from "@/shared/types/user";

export function CurrentUserAvatar({
  user,
  size = "md",
  className,
}: {
  user: User;
  size?: AvatarSize;
  className?: string;
}) {
  return (
    <UserAvatar
      seed={user.id}
      name={displayName(user)}
      src={user.userAvatar}
      size={size}
      className={className}
    />
  );
}
