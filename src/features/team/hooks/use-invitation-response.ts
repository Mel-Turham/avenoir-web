"use client";

import { type InfiniteData, useQueryClient } from "@tanstack/react-query";
import { updateInfiniteList, upsertItem } from "@/core/query/infinite-list";
import { queryKeys } from "@/core/query/query-keys";
import type { workspacesApi } from "@/features/workspaces/api/workspaces.api";
import type { Workspace } from "@/shared/types/workspace";

type WorkspacePages = InfiniteData<
  Awaited<ReturnType<typeof workspacesApi.list>>
>;

export function useJoinedWorkspace() {
  const queryClient = useQueryClient();
  return (workspace: Workspace) => {
    queryClient.setQueryData<WorkspacePages>(
      queryKeys.workspaces.list(),
      (pages) =>
        updateInfiniteList<
          "workspaces",
          Workspace,
          WorkspacePages["pages"][number]
        >(pages, "workspaces", upsertItem(workspace)),
    );
    queryClient.invalidateQueries({ queryKey: queryKeys.invitations.all });
  };
}
