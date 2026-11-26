"use client";

import { useCallback } from "react";
import type { Task } from "@/features/tasks/types";
import { useCurrentUserId } from "@/features/users/hooks/use-me";
import { useCan } from "@/features/workspaces/hooks/use-permissions";

export function useCanDeleteTask() {
  const meId = useCurrentUserId();
  const can = useCan();
  return useCallback(
    (task: Pick<Task, "createdById">) =>
      task.createdById === meId || can("tasks:delete:any"),
    [meId, can],
  );
}
