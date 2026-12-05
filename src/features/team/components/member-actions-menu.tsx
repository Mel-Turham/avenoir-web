"use client";

import {
  Calendar03Icon,
  Call02Icon,
  Copy01Icon,
  Mail01Icon,
  MoreHorizontalIcon,
  Shield01Icon,
  UserRemove01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { useState } from "react";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTeamActions } from "@/features/team/hooks/use-team-actions";
import type { Member } from "@/features/team/types";
import { useCurrentUserId } from "@/features/users/hooks/use-me";
import { useCanManageRole } from "@/features/workspaces/hooks/use-permissions";
import { INVITABLE_ROLES, ROLE_LABELS } from "@/features/workspaces/lib/roles";
import type { WorkspaceRole } from "@/features/workspaces/types";
import { cn } from "@/lib/utils";
import {
  selectActiveWorkspace,
  useAppStore,
  useRoleOf,
} from "@/store/app-store";

export function MemberActionsMenu({
  member,
  className,
}: {
  member: Member;
  className?: string;
}) {
  const { updateMemberRole, removeMember } = useTeamActions();
  const meId = useCurrentUserId();
  const activeWorkspace = useAppStore(selectActiveWorkspace);
  const canManageRole = useCanManageRole();
  const roleOf = useRoleOf();
  const [confirmingRemove, setConfirmingRemove] = useState(false);
  const role = roleOf(member.id);
  const manageable = member.id !== meId && canManageRole(role);
  const assignableRoles = INVITABLE_ROLES.filter(canManageRole);

  function changeRole(next: WorkspaceRole) {
    if (next === role) return;
    updateMemberRole(member.id, next);
    sileo.success({
      title: "Rôle mis à jour",
      description: `${member.name} est maintenant ${ROLE_LABELS[next].toLowerCase()}.`,
    });
  }

  function handleRemove() {
    if (!confirmingRemove) return setConfirmingRemove(true);
    removeMember(member.id);
    sileo.success({
      title: "Membre retiré",
      description: `${member.name} n’a plus accès à ${activeWorkspace.name}.`,
    });
  }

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
    <DropdownMenu
      onOpenChange={(open) => {
        if (!open) setConfirmingRemove(false);
      }}
    >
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
        {manageable && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <HugeiconsIcon icon={Shield01Icon} />
                Changer le rôle
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-40">
                <DropdownMenuRadioGroup
                  value={role}
                  onValueChange={(value) => changeRole(value as WorkspaceRole)}
                >
                  {assignableRoles.map((item) => (
                    <DropdownMenuRadioItem key={item} value={item}>
                      {ROLE_LABELS[item]}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuItem
              variant="destructive"
              closeOnClick={confirmingRemove}
              onClick={handleRemove}
            >
              <HugeiconsIcon icon={UserRemove01Icon} />
              {confirmingRemove
                ? "Confirmer le retrait"
                : "Retirer de l’espace"}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
