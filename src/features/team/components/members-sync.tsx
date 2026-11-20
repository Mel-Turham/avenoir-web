"use client";

import { useEffect } from "react";
import { useMembersQuery } from "@/features/team/hooks/use-members";
import { useAppActions, useAppStore } from "@/store/app-store";

export function MembersSync() {
  const workspaceId = useAppStore((s) => s.activeWorkspaceId);
  const { data } = useMembersQuery(workspaceId);
  const { syncMembers } = useAppActions();

  useEffect(() => {
    if (data) syncMembers(workspaceId, data.members, data.memberships);
  }, [workspaceId, data, syncMembers]);

  return null;
}
