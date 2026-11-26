import type { UserColor } from "@/shared/types/user";

export type WorkspaceKind = "personal" | "team";

export type WorkspaceRole = "owner" | "admin" | "member";

export type Permission =
  | "workspace:update"
  | "workspace:delete"
  | "workspace:transfer"
  | "members:manage"
  | "admins:manage"
  | "invitations:manage"
  | "boards:manage"
  | "categories:manage"
  | "tasks:delete:any"
  | "events:edit:any"
  | "groups:manage:any";

export type Workspace = {
  id: string;
  name: string;
  color: UserColor;
  image: string | null;
  kind: WorkspaceKind;
  myRole: WorkspaceRole;
  permissions: Permission[];
  memberCount: number;
  createdAt: string;
  updatedAt: string;
};
