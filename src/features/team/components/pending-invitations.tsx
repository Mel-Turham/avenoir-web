"use client";

import {
  Delete02Icon,
  Mail01Icon,
  MoreHorizontalIcon,
  RefreshIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { formatDistanceToNowStrict } from "date-fns";
import { fr } from "date-fns/locale";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ApiError } from "@/core/api/api-error";
import { useTeamActions } from "@/features/team/hooks/use-team-actions";
import { useCanManageRole } from "@/features/workspaces/hooks/use-permissions";
import { ROLE_LABELS, ROLE_PILL } from "@/features/workspaces/lib/roles";
import type { Invitation } from "@/features/workspaces/types";
import { useNow } from "@/hooks/use-now";
import { cn } from "@/lib/utils";
import { selectInvitations, useAppStore, useGetMember } from "@/store/app-store";

export function PendingInvitations() {
  const canManageRole = useCanManageRole();
  const invitations = useAppStore(selectInvitations);
  const getMember = useGetMember();
  const now = useNow();

  if (invitations.length === 0) return null;

  return (
    <section aria-labelledby="pending-invitations" className="surface-shell">
      <div className="surface-card overflow-hidden">
        <header className="flex items-center gap-2 border-b px-5 py-3.5">
          <h2
            id="pending-invitations"
            className="text-sm font-semibold tracking-tight"
          >
            Invitations en attente
          </h2>
          <span className="rounded-md bg-foreground/6 px-1.5 text-xs text-muted-foreground tabular-nums">
            {invitations.length}
          </span>
        </header>
        <ul className="divide-y">
          {invitations.map((invitation) => {
            const expired = new Date(invitation.expiresAt) <= now;
            const inviter = invitation.invitedById
              ? getMember(invitation.invitedById)
              : undefined;
            return (
              <li
                key={invitation.id}
                className="group flex items-center gap-3 px-5 py-3"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-dashed border-foreground/20 text-muted-foreground">
                  <HugeiconsIcon icon={Mail01Icon} className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {invitation.email}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {expired
                      ? "Expirée"
                      : `Envoyée il y a ${formatDistanceToNowStrict(new Date(invitation.invitedAt), { locale: fr })}`}
                    {inviter && ` · par ${inviter.name}`}
                  </p>
                </div>
                <span
                  className={cn(
                    "hidden rounded-full px-2.5 py-1 text-xs font-medium sm:inline",
                    expired
                      ? "bg-destructive/10 text-destructive"
                      : ROLE_PILL[invitation.role],
                  )}
                >
                  {expired ? "Expirée" : ROLE_LABELS[invitation.role]}
                </span>
                {canManageRole(invitation.role) && (
                  <InvitationActions invitation={invitation} />
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function InvitationActions({ invitation }: { invitation: Invitation }) {
  const { resendInvitation, revokeInvitation } = useTeamActions();

  const fail = (title: string) => (error: unknown) =>
    sileo.error({ title, description: ApiError.from(error).message });

  function resend() {
    resendInvitation(invitation.id)
      .then(() =>
        sileo.success({
          title: "Invitation renvoyée",
          description: invitation.email,
        }),
      )
      .catch(fail("Invitation non renvoyée"));
  }

  function revoke() {
    revokeInvitation(invitation.id)
      .then(() =>
        sileo.success({
          title: "Invitation annulée",
          description: invitation.email,
        }),
      )
      .catch(fail("Invitation non annulée"));
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Actions pour l’invitation de ${invitation.email}`}
            className="text-muted-foreground"
          />
        }
      >
        <HugeiconsIcon icon={MoreHorizontalIcon} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuItem onClick={resend}>
          <HugeiconsIcon icon={RefreshIcon} />
          Renvoyer
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onClick={revoke}
        >
          <HugeiconsIcon icon={Delete02Icon} />
          Annuler l’invitation
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
