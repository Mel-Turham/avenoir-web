import { apiRequest } from "@/core/api/client";
import { endpoints } from "@/core/api/endpoints";
import type { Member } from "@/features/team/types";
import type { ApiMember } from "@/shared/types/member";

export const MEMBERS_PAGE_SIZE = 100;

export const toMember = (member: ApiMember): Member => ({
  id: member.id,
  name: member.name,
  email: member.email,
  phone: member.phone ?? "",
  role: member.role ?? "",
  department: member.department,
  location: member.location ?? "",
  initials: member.initials,
  color: member.color,
  status: member.status,
  workHours: member.workHours,
  userAvatar: member.userAvatar,
});

export const membersApi = {
  list: async (workspaceId: string, page: number, signal?: AbortSignal) => {
    const { members, memberships, pagination } = await apiRequest(
      endpoints.workspaces.members,
      {
        params: { workspaceId },
        query: { page, limit: MEMBERS_PAGE_SIZE },
        signal,
      },
    );
    return { members: members.map(toMember), memberships, pagination };
  },
};
