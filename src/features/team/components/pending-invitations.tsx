"use client";

import {
  Copy01Icon,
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
import { useNow } from "@/hooks/use-now";
import { ROLE_LABELS, ROLE_PILL } from "@/features/workspaces/lib/roles";
import type { Invitation } from "@/features/workspaces/types";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

export function PendingInvitations({ canManage }: { canManage: boolean }) {
  const { invitations, getMember } = useAppStore();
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
            const inviter = getMember(invitation.invitedById);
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
                {canManage && <InvitationActions invitation={invitation} />}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function InvitationActions({ invitation }: { invitation: Invitation }) {
  const { resendInvitation, revokeInvitation } = useAppStore();

  async function copyLink() {
    const link = `${window.location.origin}/invite/${invitation.id}`;
    try {
      await navigator.clipboard.writeText(link);
      sileo.success({ title: "Lien copié", description: invitation.email });
    } catch {
      sileo.error({
        title: "Impossible de copier le lien",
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
            aria-label={`Actions pour l’invitation de ${invitation.email}`}
            className="text-muted-foreground"
          />
        }
      >
        <HugeiconsIcon icon={MoreHorizontalIcon} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuItem
          onClick={() => {
            resendInvitation(invitation.id);
            sileo.success({
              title: "Invitation renvoyée",
              description: invitation.email,
            });
          }}
        >
          <HugeiconsIcon icon={RefreshIcon} />
          Renvoyer
        </DropdownMenuItem>
        <DropdownMenuItem onClick={copyLink}>
          <HugeiconsIcon icon={Copy01Icon} />
          Copier le lien
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onClick={() => {
            revokeInvitation(invitation.id);
            sileo.success({
              title: "Invitation annulée",
              description: invitation.email,
            });
          }}
        >
          <HugeiconsIcon icon={Delete02Icon} />
          Annuler l’invitation
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
