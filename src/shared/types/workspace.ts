import type { UserColor } from "@/shared/types/user";

export type WorkspaceKind = "personal" | "team";

export type WorkspaceRole = "owner" | "admin" | "member";

export type Workspace = {
  id: string;
  name: string;
  color: UserColor;
  image: string | null;
  kind: WorkspaceKind;
  myRole: WorkspaceRole;
  memberCount: number;
  createdAt: string;
  updatedAt: string;
};
