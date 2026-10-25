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
import { toast } from "sonner";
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
      toast.success("Email copié", { description: member.email });
    } catch {
      toast.error("Impossible de copier l'email");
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
