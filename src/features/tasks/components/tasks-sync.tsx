"use client";

import { useEffect } from "react";
import {
  useTaskColumnsQuery,
  useTasksQuery,
} from "@/features/tasks/hooks/use-tasks-query";
import { useAppActions, useAppStore } from "@/store/app-store";

export function TasksSync() {
  const workspaceId = useAppStore((s) => s.activeWorkspaceId);
  const { data: tasks } = useTasksQuery(workspaceId);
  const { data: columns } = useTaskColumnsQuery(workspaceId);
  const { syncTasks, syncTaskColumns } = useAppActions();

  useEffect(() => {
    if (columns) syncTaskColumns(workspaceId, columns);
  }, [workspaceId, columns, syncTaskColumns]);

  useEffect(() => {
    if (tasks) syncTasks(workspaceId, tasks);
  }, [workspaceId, tasks, syncTasks]);

  return null;
}
