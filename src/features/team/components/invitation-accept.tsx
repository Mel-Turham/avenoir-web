"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/core/api/api-error";
import {
  APP_ROUTES,
  REDIRECT_PARAM,
  withQuery,
} from "@/core/config/app-routes";
import { queryKeys } from "@/core/query/query-keys";
import { AuthLink } from "@/features/auth/components/auth-parts";
import { AuthStatusScreen } from "@/features/auth/components/auth-status-screen";
import { useSession } from "@/features/auth/hooks/use-session";
import { receivedInvitationsApi } from "@/features/team/api/team.api";
import { useJoinedWorkspace } from "@/features/team/hooks/use-invitation-response";
import { useInvitationPreview } from "@/features/team/hooks/use-invitations";
import { WorkspaceTile } from "@/features/workspaces/components/workspace-tile";
import { ROLE_LABELS } from "@/features/workspaces/lib/roles";
import type { InvitationStatus } from "@/shared/types/invitation";
import { rememberActiveWorkspace } from "@/store/app-store";

const CLOSED: Record<Exclude<InvitationStatus, "pending">, string> = {
  accepted: "Cette invitation a déjà été acceptée.",
  declined: "Cette invitation a été refusée.",
  revoked: "Cette invitation a été annulée par l’espace.",
  expired: "Cette invitation a expiré. Demandez-en une nouvelle.",
};

const backToApp = (
  <AuthLink href={APP_ROUTES.dashboard}>Aller au tableau de bord</AuthLink>
);

export function InvitationAccept({ token }: { token: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const joined = useJoinedWorkspace();
  const { status: session } = useSession();
  const preview = useInvitationPreview(token);
  const linkKey = queryKeys.invitations.link(token);

  const accept = useMutation({
    mutationFn: () => receivedInvitationsApi.acceptLink(token),
    onSuccess: (workspace) => {
      joined(workspace);
      rememberActiveWorkspace(workspace.id);
      sileo.success({
        title: "Invitation acceptée",
        description: `Bienvenue dans ${workspace.name}`,
      });
      router.replace(APP_ROUTES.dashboard);
    },
    onError: (error) =>
      sileo.error({
        title: "Invitation non acceptée",
        description: ApiError.from(error).message,
      }),
  });

  const decline = useMutation({
    mutationFn: () => receivedInvitationsApi.declineLink(token),
    onSuccess: (invitation) => {
      queryClient.setQueryData(linkKey, invitation);
      sileo.show({ title: "Invitation refusée" });
    },
    onError: (error) =>
      sileo.error({
        title: "Invitation non refusée",
        description: ApiError.from(error).message,
      }),
  });

  if (!token || preview.isError) {
    return (
      <AuthStatusScreen
        status="mail"
        title="Lien invalide"
        description={
          preview.error
            ? ApiError.from(preview.error).message
            : "Ce lien d’invitation est incomplet ou n’existe plus."
        }
        footer={backToApp}
      />
    );
  }

  const invitation = preview.data;
  if (!invitation || session === "pending") {
    return <Skeleton className="h-80 w-full max-w-sm rounded-3xl" />;
  }

  if (invitation.status !== "pending") {
    return (
      <AuthStatusScreen
        status={invitation.status === "accepted" ? "success" : "mail"}
        title={invitation.workspace.name}
        description={CLOSED[invitation.status]}
        footer={backToApp}
      />
    );
  }

  const here = withQuery(APP_ROUTES.invitationAccept, { token });
  const busy = accept.isPending || decline.isPending;

  return (
    <AuthStatusScreen
      status="mail"
      title={`Rejoindre ${invitation.workspace.name}`}
      description={
        <>
          {invitation.invitedBy ? (
            <span className="font-medium text-foreground">
              {invitation.invitedBy}
            </span>
          ) : (
            "Un membre"
          )}{" "}
          vous invite en tant que {ROLE_LABELS[invitation.role].toLowerCase()}.
          L’invitation a été envoyée à{" "}
          <span className="font-medium text-foreground">
            {invitation.email}
          </span>
          .
        </>
      }
    >
      <div className="flex flex-col items-center gap-5">
        <WorkspaceTile workspace={invitation.workspace} size="lg" />
        {invitation.message && (
          <p className="w-full rounded-2xl bg-muted px-4 py-3 text-left text-sm text-muted-foreground">
            « {invitation.message} »
          </p>
        )}
        <div className="flex w-full flex-col gap-2">
          {session === "authenticated" ? (
            <Button
              className="h-10 w-full"
              disabled={busy}
              loading={accept.isPending}
              onClick={() => accept.mutate()}
            >
              Rejoindre l’espace
            </Button>
          ) : (
            <Button
              className="h-10 w-full"
              disabled={busy}
              onClick={() =>
                router.push(
                  withQuery(APP_ROUTES.auth.login, { [REDIRECT_PARAM]: here }),
                )
              }
            >
              Se connecter pour rejoindre
            </Button>
          )}
          <Button
            variant="ghost"
            className="h-10 w-full"
            disabled={busy}
            loading={decline.isPending}
            onClick={() => decline.mutate()}
          >
            Refuser l’invitation
          </Button>
        </div>
      </div>
    </AuthStatusScreen>
  );
}
