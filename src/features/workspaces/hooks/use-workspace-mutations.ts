"use client";

import {
  type InfiniteData,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import type { UpdateWorkspaceInput } from "@/core/api/endpoints/workspaces.endpoints";
import {
  removeItem,
  updateInfiniteList,
  upsertItem,
} from "@/core/query/infinite-list";
import { queryKeys } from "@/core/query/query-keys";
import { workspacesApi } from "@/features/workspaces/api/workspaces.api";
import type { Workspace } from "@/shared/types/workspace";
import { useAppActions } from "@/store/app-store";

type WorkspacePages = InfiniteData<
  Awaited<ReturnType<typeof workspacesApi.list>>
>;

function useWorkspacesCache() {
  const queryClient = useQueryClient();
  return (change: (list: Workspace[]) => Workspace[]) =>
    queryClient.setQueryData<WorkspacePages>(
      queryKeys.workspaces.list(),
      (data) => updateInfiniteList(data, "workspaces", change),
    );
}

function useSaved() {
  const updateCache = useWorkspacesCache();
  const { saveWorkspace } = useAppActions();
  return (workspace: Workspace) => {
    updateCache(upsertItem(workspace));
    saveWorkspace(workspace);
  };
}

export function useCreateWorkspace() {
  const onSuccess = useSaved();
  return useMutation({ mutationFn: workspacesApi.create, onSuccess });
}

export function useUpdateWorkspace() {
  const onSuccess = useSaved();
  return useMutation({
    mutationFn: ({
      workspaceId,
      ...body
    }: UpdateWorkspaceInput & { workspaceId: string }) =>
      workspacesApi.update(workspaceId, body),
    onSuccess,
  });
}

export function useUpdateWorkspaceImage() {
  const onSuccess = useSaved();
  return useMutation({
    mutationFn: ({ workspaceId, file }: { workspaceId: string; file: File }) =>
      workspacesApi.updateImage(workspaceId, file),
    onSuccess,
  });
}

export function useRemoveWorkspaceImage() {
  const onSuccess = useSaved();
  return useMutation({ mutationFn: workspacesApi.removeImage, onSuccess });
}

export function useDeleteWorkspace() {
  const updateCache = useWorkspacesCache();
  const { deleteWorkspace } = useAppActions();
  return useMutation({
    mutationFn: workspacesApi.remove,
    onSuccess: (_data, workspaceId) => {
      updateCache(removeItem(workspaceId));
      deleteWorkspace(workspaceId);
    },
  });
}
