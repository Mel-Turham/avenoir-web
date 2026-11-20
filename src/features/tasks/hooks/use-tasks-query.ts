"use client";

import type { InfiniteData } from "@tanstack/react-query";
import { flattenPages } from "@/core/query/infinite-list";
import { queryKeys } from "@/core/query/query-keys";
import { useAllPages } from "@/core/query/use-all-pages";
import { taskColumnsApi, tasksApi } from "@/features/tasks/api/tasks.api";

export type TaskPage = Awaited<ReturnType<typeof tasksApi.list>>;
export type TaskColumnPage = Awaited<ReturnType<typeof taskColumnsApi.list>>;

const flattenTasks = (data: InfiniteData<TaskPage>) =>
  flattenPages(data, "tasks");
const flattenColumns = (data: InfiniteData<TaskColumnPage>) =>
  flattenPages(data, "taskColumns");

export function useTasksQuery(workspaceId: string) {
  return useAllPages({
    queryKey: queryKeys.tasks.list(workspaceId),
    fetchPage: (page, signal) => tasksApi.list(workspaceId, page, signal),
    select: flattenTasks,
  });
}

export function useTaskColumnsQuery(workspaceId: string) {
  return useAllPages({
    queryKey: queryKeys.taskColumns.list(workspaceId),
    fetchPage: (page, signal) => taskColumnsApi.list(workspaceId, page, signal),
    select: flattenColumns,
  });
}
