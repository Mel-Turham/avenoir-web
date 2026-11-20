import { apiRequest } from "@/core/api/client";
import { endpoints } from "@/core/api/endpoints";
import type {
  InviteInput,
  UpdateMemberInput,
} from "@/core/api/endpoints/invitations.endpoints";
import { toMember } from "@/features/team/api/members.api";
import type { Invitation } from "@/features/workspaces/types";
import type { ApiInvitation } from "@/shared/types/invitation";

export const INVITATIONS_PAGE_SIZE = 100;

export const fromApiInvitation = (invitation: ApiInvitation): Invitation => ({
  id: invitation.id,
  email: invitation.email,
  role: invitation.role,
  message: invitation.message,
  invitedById: invitation.invitedById,
  invitedAt: invitation.invitedAt,
  expiresAt: invitation.expiresAt,
  status: invitation.status,
  respondedAt: invitation.respondedAt,
});

export const teamApi = {
  invitations: async (
    workspaceId: string,
    page: number,
    signal?: AbortSignal,
  ) => {
    const { invitations, pagination } = await apiRequest(
      endpoints.invitations.list,
      {
        params: { workspaceId },
        query: { page, limit: INVITATIONS_PAGE_SIZE, status: "all" },
        signal,
      },
    );
    return { invitations: invitations.map(fromApiInvitation), pagination };
  },
  invite: async (workspaceId: string, body: InviteInput) => {
    const { invitations } = await apiRequest(endpoints.invitations.send, {
      params: { workspaceId },
      body,
    });
    return invitations.map(fromApiInvitation);
  },
  resend: async (workspaceId: string, invitationId: string) => {
    const { invitation } = await apiRequest(endpoints.invitations.resend, {
      params: { workspaceId, invitationId },
    });
    return fromApiInvitation(invitation);
  },
  revoke: async (workspaceId: string, invitationId: string) => {
    const { invitation } = await apiRequest(endpoints.invitations.revoke, {
      params: { workspaceId, invitationId },
    });
    return fromApiInvitation(invitation);
  },
  updateMember: async (
    workspaceId: string,
    memberId: string,
    body: UpdateMemberInput,
  ) => {
    const { member, membership } = await apiRequest(
      endpoints.invitations.updateMember,
      { params: { workspaceId, memberId }, body },
    );
    return { member: toMember(member), membership };
  },
  removeMember: (workspaceId: string, memberId: string) =>
    apiRequest(endpoints.invitations.removeMember, {
      params: { workspaceId, memberId },
    }),
};

export const receivedInvitationsApi = {
  list: async (page: number, signal?: AbortSignal) => {
    const { invitations, pagination } = await apiRequest(
      endpoints.invitations.received,
      { query: { page, limit: INVITATIONS_PAGE_SIZE }, signal },
    );
    return { invitations, pagination };
  },
  accept: async (invitationId: string) =>
    (
      await apiRequest(endpoints.invitations.acceptReceived, {
        params: { invitationId },
      })
    ).workspace,
  decline: async (invitationId: string) =>
    (
      await apiRequest(endpoints.invitations.declineReceived, {
        params: { invitationId },
      })
    ).invitation,
  preview: async (token: string, signal?: AbortSignal) =>
    (
      await apiRequest(endpoints.invitations.preview, {
        params: { token },
        signal,
      })
    ).invitation,
  acceptLink: async (token: string) =>
    (await apiRequest(endpoints.invitations.acceptLink, { params: { token } }))
      .workspace,
  declineLink: async (token: string) =>
    (await apiRequest(endpoints.invitations.declineLink, { params: { token } }))
      .invitation,
};
