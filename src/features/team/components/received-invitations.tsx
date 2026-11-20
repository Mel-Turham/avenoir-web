"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/core/api/api-error";
import { queryKeys } from "@/core/query/query-keys";
import { receivedInvitationsApi } from "@/features/team/api/team.api";
import { useJoinedWorkspace } from "@/features/team/hooks/use-invitation-response";
import { useReceivedInvitations } from "@/features/team/hooks/use-invitations";
import { WorkspaceTile } from "@/features/workspaces/components/workspace-tile";
import { ROLE_LABELS } from "@/features/workspaces/lib/roles";
import type { ApiReceivedInvitation } from "@/shared/types/invitation";
import { useAppActions } from "@/store/app-store";

export function ReceivedInvitations({
  exclude,
}: {
  exclude?: Set<string>;
}) {
  const { data } = useReceivedInvitations();
  const invitations = data?.filter((i) => !exclude?.has(i.id));
  if (!invitations?.length) return null;

  return (
    <section aria-labelledby="received-invitations" className="pt-3">
      <h3
        id="received-invitations"
        className="border-b px-4 pb-2 text-xs font-medium text-muted-foreground"
      >
        Invitations reçues
      </h3>
      <ul className="divide-y">
        {invitations.map((invitation) => (
          <ReceivedInvitationItem key={invitation.id} invitation={invitation} />
        ))}
      </ul>
    </section>
  );
}

function ReceivedInvitationItem({
  invitation,
}: {
  invitation: ApiReceivedInvitation;
}) {
  const queryClient = useQueryClient();
  const joined = useJoinedWorkspace();
  const { saveWorkspace } = useAppActions();
  const fail = (title: string) => (error: unknown) =>
    sileo.error({ title, description: ApiError.from(error).message });

  const accept = useMutation({
    mutationFn: () => receivedInvitationsApi.accept(invitation.id),
    onSuccess: (workspace) => {
      joined(workspace);
      saveWorkspace(workspace);
      sileo.success({
        title: "Invitation acceptée",
        description: `Bienvenue dans ${workspace.name}`,
      });
    },
    onError: fail("Invitation non acceptée"),
  });

  const decline = useMutation({
    mutationFn: () => receivedInvitationsApi.decline(invitation.id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.invitations.received(),
      });
      sileo.show({
        title: "Invitation refusée",
        description: invitation.workspace.name,
      });
    },
    onError: fail("Invitation non refusée"),
  });

  const busy = accept.isPending || decline.isPending;

  return (
    <li className="flex gap-3 px-4 py-3">
      <WorkspaceTile workspace={invitation.workspace} />
      <div className="min-w-0 flex-1">
        <p className="text-sm">
          {invitation.invitedBy ? (
            <span className="font-medium">{invitation.invitedBy}</span>
          ) : (
            "On"
          )}{" "}
          vous invite à rejoindre{" "}
          <span className="font-medium">{invitation.workspace.name}</span> en
          tant que {ROLE_LABELS[invitation.role].toLowerCase()}.
        </p>
        {invitation.message && (
          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
            « {invitation.message} »
          </p>
        )}
        <div className="mt-2.5 flex gap-2">
          <Button
            size="sm"
            className="min-w-20"
            disabled={busy}
            loading={accept.isPending}
            onClick={() => accept.mutate()}
          >
            Accepter
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="min-w-20"
            disabled={busy}
            loading={decline.isPending}
            onClick={() => decline.mutate()}
          >
            Refuser
          </Button>
        </div>
      </div>
    </li>
  );
}
