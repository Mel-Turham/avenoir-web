"use client";

import {
  Calendar03Icon,
  Call02Icon,
  Copy01Icon,
  Mail01Icon,
  MoreHorizontalIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Member } from "@/features/team/types";
import { cn } from "@/lib/utils";

export function MemberActionsMenu({
  member,
  className,
}: {
  member: Member;
  className?: string;
}) {
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(member.email);
      sileo.success({ title: "Email copié", description: member.email });
    } catch {
      sileo.error({
        title: "Impossible de copier l'email",
        description: "Autorisez l'accès au presse-papiers puis réessayez.",
      });
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Actions pour ${member.name}`}
            className={cn("text-muted-foreground", className)}
          />
        }
      >
        <HugeiconsIcon icon={MoreHorizontalIcon} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuItem render={<Link href="/calendar?view=week" />}>
          <HugeiconsIcon icon={Calendar03Icon} />
          Voir le planning
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => window.location.assign(`mailto:${member.email}`)}
        >
          <HugeiconsIcon icon={Mail01Icon} />
          Envoyer un email
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() =>
            window.location.assign(`tel:${member.phone.replace(/\s/g, "")}`)
          }
        >
          <HugeiconsIcon icon={Call02Icon} />
          Appeler
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={copyEmail}>
          <HugeiconsIcon icon={Copy01Icon} />
          Copier l'email
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
