import type { UserColor, UserStatus } from "@/shared/types/user";
import type { WorkspaceRole } from "@/shared/types/workspace";

export type Department =
  | "product"
  | "design"
  | "engineering"
  | "marketing"
  | "support";

export type ApiMember = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string | null;
  department: Department | null;
  location: string | null;
  initials: string;
  color: UserColor;
  status: UserStatus;
  workHours: [number, number];
  userAvatar: string | null;
};

export type ApiMembership = {
  memberId: string;
  role: WorkspaceRole;
  joinedAt: string;
};
