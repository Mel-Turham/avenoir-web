"use client";

import { useEffect, useMemo } from "react";
import { useInvitationsQuery } from "@/features/team/hooks/use-invitations";
import { canManageMembers } from "@/features/workspaces/lib/roles";
import {
  selectMyRole,
  useAppActions,
  useAppStore,
} from "@/store/app-store";

const OPEN_STATUSES = new Set(["pending", "expired"]);

export function InvitationsSync() {
  const workspaceId = useAppStore((s) => s.activeWorkspaceId);
  const canManage = canManageMembers(useAppStore(selectMyRole));
  const { data } = useInvitationsQuery(workspaceId, canManage);
  const { syncInvitations } = useAppActions();

  const open = useMemo(
    () => data?.filter((i) => !i.status || OPEN_STATUSES.has(i.status)),
    [data],
  );

  useEffect(() => {
    if (open) syncInvitations(workspaceId, open);
  }, [workspaceId, open, syncInvitations]);

  useEffect(() => {
    if (!canManage) syncInvitations(workspaceId, []);
  }, [workspaceId, canManage, syncInvitations]);

  return null;
}
