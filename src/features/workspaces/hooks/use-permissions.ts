"use client";

import { useCallback } from "react";
import { can, canManageRole } from "@/features/workspaces/lib/roles";
import type {
  Permission,
  Workspace,
  WorkspaceRole,
} from "@/features/workspaces/types";
import {
  selectActiveWorkspace,
  selectIsPersonal,
  useAppStore,
} from "@/store/app-store";

const TEAM_ONLY = new Set<Permission>([
  "workspace:delete",
  "workspace:transfer",
  "members:manage",
  "admins:manage",
  "invitations:manage",
  "groups:manage:any",
]);

export function canIn(
  workspace: Workspace | undefined,
  permission: Permission,
) {
  if (workspace?.kind === "personal" && TEAM_ONLY.has(permission)) return false;
  return can(workspace, permission);
}

export function useCan() {
  const workspace = useAppStore(selectActiveWorkspace);
  return useCallback(
    (permission: Permission) => canIn(workspace, permission),
    [workspace],
  );
}

export function useCanManageRole() {
  const workspace = useAppStore(selectActiveWorkspace);
  return useCallback(
    (target: WorkspaceRole | null) =>
      workspace?.kind !== "personal" && canManageRole(workspace, target),
    [workspace],
  );
}

export function useIsPersonal() {
  return useAppStore(selectIsPersonal);
}
