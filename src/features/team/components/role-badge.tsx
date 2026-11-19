"use client";

import { ROLE_LABELS, ROLE_PILL } from "@/features/workspaces/lib/roles";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

export function RoleBadge({
  memberId,
  className,
}: {
  memberId: string;
  className?: string;
}) {
  const { roleOf } = useAppStore();
  const role = roleOf(memberId);
  if (!role || role === "member") return null;
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-medium",
        ROLE_PILL[role],
        className,
      )}
    >
      {ROLE_LABELS[role]}
    </span>
  );
}
