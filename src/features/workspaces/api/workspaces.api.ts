import { apiRequest } from "@/core/api/client";
import { endpoints } from "@/core/api/endpoints";
import type {
  CreateWorkspaceInput,
  UpdateWorkspaceInput,
} from "@/core/api/endpoints/workspaces.endpoints";

export const WORKSPACES_PAGE_SIZE = 50;
const IMAGE_FIELD = "image";

export const workspacesApi = {
  list: async (page: number, signal?: AbortSignal) => {
    const { workspaces, pagination } = await apiRequest(
      endpoints.workspaces.list,
      { query: { page, limit: WORKSPACES_PAGE_SIZE }, signal },
    );
    return { workspaces, pagination };
  },
  create: async (body: CreateWorkspaceInput) =>
    (await apiRequest(endpoints.workspaces.create, { body })).workspace,
  update: async (workspaceId: string, body: UpdateWorkspaceInput) =>
    (
      await apiRequest(endpoints.workspaces.update, {
        params: { workspaceId },
        body,
      })
    ).workspace,
  remove: (workspaceId: string) =>
    apiRequest(endpoints.workspaces.remove, { params: { workspaceId } }),
  updateImage: async (workspaceId: string, file: File) => {
    const body = new FormData();
    body.append(IMAGE_FIELD, file);
    return (
      await apiRequest(endpoints.workspaces.updateImage, {
        params: { workspaceId },
        body,
      })
    ).workspace;
  },
  removeImage: async (workspaceId: string) =>
    (
      await apiRequest(endpoints.workspaces.removeImage, {
        params: { workspaceId },
      })
    ).workspace,
};
