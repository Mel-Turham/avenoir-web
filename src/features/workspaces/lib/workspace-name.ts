import type { Workspace } from "@/features/workspaces/types";

export const WORKSPACE_NAME_MAX = 80;

export const isWorkspaceNameTaken = (
  workspaces: Pick<Workspace, "id" | "name">[],
  name: string,
  exceptId?: string,
) =>
  workspaces.some(
    (w) => w.id !== exceptId && w.name.toLowerCase() === name.toLowerCase(),
  );
