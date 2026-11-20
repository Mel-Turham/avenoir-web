import type { UserColor } from "@/shared/types/user";
import type { WorkspaceRole } from "@/shared/types/workspace";

export type InvitationStatus =
  | "pending"
  | "expired"
  | "accepted"
  | "declined"
  | "revoked";

export type InvitableRole = Exclude<WorkspaceRole, "owner">;

export type ApiInvitation = {
  id: string;
  email: string;
  role: InvitableRole;
  message?: string;
  status: InvitationStatus;
  invitedById: string | null;
  invitedAt: string;
  expiresAt: string;
  respondedAt: string | null;
};

export type ApiReceivedInvitation = {
  id: string;
  email: string;
  role: InvitableRole;
  message?: string;
  status: InvitationStatus;
  invitedAt: string;
  expiresAt: string;
  respondedAt: string | null;
  workspace: {
    id: string;
    name: string;
    color: UserColor;
    image: string | null;
  };
  invitedBy: string | null;
};
