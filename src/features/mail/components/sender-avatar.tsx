"use client";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { UserAvatar } from "@/components/user-avatar";
import { addressLabel } from "@/features/mail/lib/mail";
import type { MailAddress } from "@/features/mail/types";

export function SenderAvatar({
  address,
  logo,
  size = "md",
}: {
  address: MailAddress | null;
  logo?: string | null;
  size?: "md" | "lg";
}) {
  const name = addressLabel(address);
  const fallback = (
    <UserAvatar seed={address?.email ?? name} name={name} size={size} />
  );
  if (!logo) return fallback;

  return (
    <Avatar size={size === "lg" ? "lg" : "default"} title={name}>
      <AvatarImage
        src={logo}
        alt={name}
        className="bg-white object-contain p-0.5"
      />
      <AvatarFallback className="bg-transparent">{fallback}</AvatarFallback>
    </Avatar>
  );
}
