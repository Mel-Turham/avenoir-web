import { API_ROUTES } from "@/core/api/api-routes";
import { endpoint } from "@/core/api/endpoint";
import { buildPath } from "@/core/api/path";
import type {
  ApiSuccess,
  Paginated,
  PaginationQuery,
} from "@/shared/types/api";
import type { ApiMember, ApiMembership } from "@/shared/types/member";
import type { UserColor } from "@/shared/types/user";
import type { Workspace } from "@/shared/types/workspace";

export type WorkspaceParams = { workspaceId: string };
export type CreateWorkspaceInput = { name: string; color?: UserColor };
export type UpdateWorkspaceInput = Partial<{ name: string; color: UserColor }>;

export type WorkspaceResponse = ApiSuccess<{ workspace: Workspace }>;
export type WorkspacesResponse = ApiSuccess<
  Paginated<{ workspaces: Workspace[] }>
>;
export type MembersResponse = ApiSuccess<
  Paginated<{ members: ApiMember[]; memberships: ApiMembership[] }>
>;

const detail = (params: WorkspaceParams) =>
  buildPath(API_ROUTES.workspaces.detail, params);
const image = (params: WorkspaceParams) =>
  buildPath(API_ROUTES.workspaces.image, params);
const members = (params: WorkspaceParams) =>
  buildPath(API_ROUTES.workspaces.members, params);

export const workspacesEndpoints = {
  list: endpoint<WorkspacesResponse, never, never, PaginationQuery>()(
    "get",
    API_ROUTES.workspaces.list,
  ),
  create: endpoint<WorkspaceResponse, CreateWorkspaceInput>()(
    "post",
    API_ROUTES.workspaces.list,
  ),
  get: endpoint<WorkspaceResponse, never, WorkspaceParams>()("get", detail),
  update: endpoint<WorkspaceResponse, UpdateWorkspaceInput, WorkspaceParams>()(
    "patch",
    detail,
  ),
  remove: endpoint<void, never, WorkspaceParams>()("delete", detail),
  updateImage: endpoint<WorkspaceResponse, FormData, WorkspaceParams>()(
    "put",
    image,
  ),
  removeImage: endpoint<WorkspaceResponse, never, WorkspaceParams>()(
    "delete",
    image,
  ),
  members: endpoint<MembersResponse, never, WorkspaceParams, PaginationQuery>()(
    "get",
    members,
  ),
};
