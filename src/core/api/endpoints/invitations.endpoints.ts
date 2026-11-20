import { API_ROUTES } from "@/core/api/api-routes";
import { endpoint } from "@/core/api/endpoint";
import type { WorkspaceParams } from "@/core/api/endpoints/workspaces.endpoints";
import { buildPath } from "@/core/api/path";
import type {
  ApiSuccess,
  Paginated,
  PaginationQuery,
} from "@/shared/types/api";
import type {
  ApiInvitation,
  ApiReceivedInvitation,
  InvitableRole,
  InvitationStatus,
} from "@/shared/types/invitation";
import type {
  ApiMember,
  ApiMembership,
  Department,
} from "@/shared/types/member";
import type { Workspace } from "@/shared/types/workspace";

export type InvitationParams = WorkspaceParams & { invitationId: string };
export type MemberParams = WorkspaceParams & { memberId: string };
export type ReceivedInvitationParams = { invitationId: string };
export type InvitationTokenParams = { token: string };

export type InvitationListQuery = PaginationQuery & {
  status?: InvitationStatus | "all";
};
export type InviteInput = {
  emails: string[];
  role: InvitableRole;
  message?: string;
};
export type UpdateMemberInput = Partial<{
  role: InvitableRole;
  jobTitle: string | null;
  department: Department | null;
}>;

export type InvitationsResponse = ApiSuccess<
  Paginated<{ invitations: ApiInvitation[] }>
>;
export type SentInvitationsResponse = ApiSuccess<{
  invitations: ApiInvitation[];
}>;
export type InvitationResponse = ApiSuccess<{ invitation: ApiInvitation }>;
export type MemberResponse = ApiSuccess<{
  member: ApiMember;
  membership: ApiMembership;
}>;
export type ReceivedInvitationsResponse = ApiSuccess<
  Paginated<{ invitations: ApiReceivedInvitation[] }>
>;
export type ReceivedInvitationResponse = ApiSuccess<{
  invitation: ApiReceivedInvitation;
}>;
export type JoinedWorkspaceResponse = ApiSuccess<{ workspace: Workspace }>;

const invitations = (params: WorkspaceParams) =>
  buildPath(API_ROUTES.workspaces.invitations, params);
const invitation = (params: InvitationParams) =>
  buildPath(API_ROUTES.workspaces.invitation, params);
const resend = (params: InvitationParams) =>
  buildPath(API_ROUTES.workspaces.resendInvitation, params);
const member = (params: MemberParams) =>
  buildPath(API_ROUTES.workspaces.member, params);
const acceptReceived = (params: ReceivedInvitationParams) =>
  buildPath(API_ROUTES.receivedInvitations.accept, params);
const declineReceived = (params: ReceivedInvitationParams) =>
  buildPath(API_ROUTES.receivedInvitations.decline, params);
const preview = (params: InvitationTokenParams) =>
  buildPath(API_ROUTES.invitationLinks.preview, params);
const acceptLink = (params: InvitationTokenParams) =>
  buildPath(API_ROUTES.invitationLinks.accept, params);
const declineLink = (params: InvitationTokenParams) =>
  buildPath(API_ROUTES.invitationLinks.decline, params);

export const invitationsEndpoints = {
  list: endpoint<
    InvitationsResponse,
    never,
    WorkspaceParams,
    InvitationListQuery
  >()("get", invitations),
  send: endpoint<SentInvitationsResponse, InviteInput, WorkspaceParams>()(
    "post",
    invitations,
  ),
  resend: endpoint<InvitationResponse, never, InvitationParams>()(
    "post",
    resend,
  ),
  revoke: endpoint<InvitationResponse, never, InvitationParams>()(
    "delete",
    invitation,
  ),
  updateMember: endpoint<MemberResponse, UpdateMemberInput, MemberParams>()(
    "patch",
    member,
  ),
  removeMember: endpoint<void, never, MemberParams>()("delete", member),
  received: endpoint<
    ReceivedInvitationsResponse,
    never,
    never,
    PaginationQuery
  >()("get", API_ROUTES.receivedInvitations.list),
  acceptReceived: endpoint<
    JoinedWorkspaceResponse,
    never,
    ReceivedInvitationParams
  >()("post", acceptReceived),
  declineReceived: endpoint<
    ReceivedInvitationResponse,
    never,
    ReceivedInvitationParams
  >()("post", declineReceived),
  preview: endpoint<ReceivedInvitationResponse, never, InvitationTokenParams>()(
    "get",
    preview,
    { auth: false },
  ),
  acceptLink: endpoint<JoinedWorkspaceResponse, never, InvitationTokenParams>()(
    "post",
    acceptLink,
  ),
  declineLink: endpoint<
    ReceivedInvitationResponse,
    never,
    InvitationTokenParams
  >()("post", declineLink, { auth: false }),
};
