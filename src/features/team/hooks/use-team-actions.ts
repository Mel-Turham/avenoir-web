"use client";

import { type InfiniteData, useQueryClient } from "@tanstack/react-query";
import { sileo } from "sileo";
import { ApiError } from "@/core/api/api-error";
import { updateInfiniteList, upsertItem } from "@/core/query/infinite-list";
import { queryKeys } from "@/core/query/query-keys";
import { teamApi } from "@/features/team/api/team.api";
import type { InvitationPage } from "@/features/team/hooks/use-invitations";
import type { Invitation, WorkspaceRole } from "@/features/workspaces/types";
import type { InvitableRole } from "@/shared/types/invitation";
import { useAppActions, useAppStoreApi } from "@/store/app-store";

export type InvitationRequest = {
  emails: string[];
  role: InvitableRole;
  message?: string;
};

export function useTeamActions() {
  const store = useAppStoreApi();
  const local = useAppActions();
  const queryClient = useQueryClient();
  const activeId = () => store.getState().activeWorkspaceId;

  const refreshMembers = (workspaceId: string) => {
    queryClient.invalidateQueries({
      queryKey: queryKeys.workspaces.members(workspaceId),
    });
    queryClient.invalidateQueries({ queryKey: queryKeys.workspaces.list() });
  };

  const storeInvitations = (workspaceId: string, items: Invitation[]) =>
    queryClient.setQueryData<InfiniteData<InvitationPage>>(
      queryKeys.workspaces.invitations(workspaceId),
      (pages) =>
        updateInfiniteList<"invitations", Invitation, InvitationPage>(
          pages,
          "invitations",
          (list) =>
            items.reduce<Invitation[]>(
              (acc, item) => upsertItem(item)(acc),
              list,
            ),
        ),
    );

  const fail = (title: string) => (error: unknown) => {
    sileo.error({ title, description: ApiError.from(error).message });
  };

  const sendInvitations = async ({
    emails,
    role,
    message,
  }: InvitationRequest) => {
    const workspaceId = activeId();
    const sent = await teamApi.invite(workspaceId, { emails, role, message });
    storeInvitations(workspaceId, sent);
    return sent;
  };

  const resendInvitation = (id: string) => {
    const workspaceId = activeId();
    return teamApi.resend(workspaceId, id).then((invitation) => {
      storeInvitations(workspaceId, [invitation]);
      return invitation;
    });
  };

  const revokeInvitation = (id: string) => {
    const workspaceId = activeId();
    return teamApi.revoke(workspaceId, id).then((invitation) => {
      storeInvitations(workspaceId, [invitation]);
      return invitation;
    });
  };

  const updateMemberRole = (memberId: string, role: WorkspaceRole) => {
    if (role === "owner") return;
    const workspaceId = activeId();
    local.updateMemberRole(memberId, role);
    teamApi
      .updateMember(workspaceId, memberId, { role })
      .catch(fail("Rôle non modifié"))
      .finally(() => refreshMembers(workspaceId));
  };

  const removeMember = (memberId: string) => {
    const workspaceId = activeId();
    local.removeMember(memberId);
    teamApi
      .removeMember(workspaceId, memberId)
      .catch(fail("Membre non retiré"))
      .finally(() => refreshMembers(workspaceId));
  };

  return {
    sendInvitations,
    resendInvitation,
    revokeInvitation,
    updateMemberRole,
    removeMember,
  };
}
