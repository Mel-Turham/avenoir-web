"use client";

import { type InfiniteData, useQueryClient } from "@tanstack/react-query";
import { sileo } from "sileo";
import { ApiError } from "@/core/api/api-error";
import { updateInfiniteList } from "@/core/query/infinite-list";
import {
  resolveId,
  resolveNullableId as resolveNullable,
  trackCreation as track,
} from "@/core/query/pending-ids";
import { queryKeys } from "@/core/query/query-keys";
import {
  toCreateTaskInput,
  toUpdateTaskInput,
} from "@/features/tasks/api/task-mapper";
import { taskColumnsApi, tasksApi } from "@/features/tasks/api/tasks.api";
import type {
  TaskColumnPage,
  TaskPage,
} from "@/features/tasks/hooks/use-tasks-query";
import type { SortBy } from "@/features/tasks/lib/task-meta";
import type { Task, TaskColumn, TaskStatus } from "@/features/tasks/types";
import { useAppActions, useAppStoreApi } from "@/store/app-store";

export function useTaskActions() {
  const store = useAppStoreApi();
  const local = useAppActions();
  const queryClient = useQueryClient();

  const activeId = () => store.getState().activeWorkspaceId;
  const dataOf = (workspaceId: string) =>
    store.getState().workspaceData[workspaceId];

  const commit = (workspaceId: string) => {
    const data = dataOf(workspaceId);
    if (!data) return;
    queryClient.setQueryData<InfiniteData<TaskPage>>(
      queryKeys.tasks.list(workspaceId),
      (pages) => updateInfiniteList(pages, "tasks", () => data.tasks),
    );
    queryClient.setQueryData<InfiniteData<TaskColumnPage>>(
      queryKeys.taskColumns.list(workspaceId),
      (pages) =>
        updateInfiniteList(pages, "taskColumns", () => data.taskColumns),
    );
  };

  const run = <T>(
    workspaceId: string,
    title: string,
    request: () => Promise<T>,
    onSuccess?: (result: T) => void,
  ) => {
    request()
      .then((result) => {
        onSuccess?.(result);
        commit(workspaceId);
        queryClient.invalidateQueries({ queryKey: queryKeys.stats.all });
      })
      .catch((error) => {
        sileo.error({ title, description: ApiError.from(error).message });
        queryClient.invalidateQueries({
          queryKey: queryKeys.tasks.list(workspaceId),
        });
        queryClient.invalidateQueries({
          queryKey: queryKeys.taskColumns.list(workspaceId),
        });
      });
  };

  const findTask = (workspaceId: string, id: string) =>
    dataOf(workspaceId)?.tasks.find((t) => t.id === id);

  const pushUpdate = (workspaceId: string, before: Task, after: Task) => {
    const patch = toUpdateTaskInput(before, after);
    if (!Object.keys(patch).length) return;
    run(
      workspaceId,
      "Tâche non enregistrée",
      async () =>
        tasksApi.update(workspaceId, await resolveId(after.id), {
          ...patch,
          ...(patch.status ? { status: await resolveId(patch.status) } : {}),
        }),
      (saved) => local.replaceTask(workspaceId, after.id, saved),
    );
  };

  const saveTask = (task: Task) => {
    const workspaceId = activeId();
    const before = findTask(workspaceId, task.id);
    local.saveTask(task);
    if (before) return pushUpdate(workspaceId, before, task);

    run(
      workspaceId,
      "Tâche non créée",
      () =>
        track(
          task.id,
          (async () =>
            tasksApi.create(workspaceId, {
              ...toCreateTaskInput(task),
              ...(task.status ? { status: await resolveId(task.status) } : {}),
            }))(),
        ),
      (created) => local.replaceTask(workspaceId, task.id, created),
    );
  };

  const updateTask = (id: string, patch: Partial<Omit<Task, "id">>) => {
    const workspaceId = activeId();
    const before = findTask(workspaceId, id);
    if (!before) return;
    local.updateTask(id, patch);
    pushUpdate(workspaceId, before, { ...before, ...patch });
  };

  const deleteTask = (id: string) => {
    const workspaceId = activeId();
    local.deleteTask(id);
    run(workspaceId, "Tâche non supprimée", async () =>
      tasksApi.remove(workspaceId, await resolveId(id)),
    );
  };

  const moveTask = (
    id: string,
    status: TaskStatus,
    beforeId: string | null,
  ) => {
    const workspaceId = activeId();
    local.moveTask(id, status, beforeId);
    run(workspaceId, "Déplacement non enregistré", async () =>
      tasksApi.move(
        workspaceId,
        await resolveId(id),
        await resolveId(status),
        await resolveNullable(beforeId),
      ),
    );
  };

  const sortStatus = (status: TaskStatus, by: SortBy) => {
    const workspaceId = activeId();
    local.sortStatus(status, by);
    run(workspaceId, "Tri non enregistré", async () =>
      taskColumnsApi.sort(workspaceId, await resolveId(status), by),
    );
  };

  const saveTaskColumn = (column: TaskColumn) => {
    const workspaceId = activeId();
    const before = dataOf(workspaceId)?.taskColumns.find(
      (c) => c.id === column.id,
    );
    local.saveTaskColumn(column);

    if (!before) {
      run(
        workspaceId,
        "Board non créé",
        () =>
          track(
            column.id,
            taskColumnsApi.create(workspaceId, {
              label: column.label,
              color: column.color,
              icon: column.icon,
            }),
          ),
        (created) => local.replaceTaskColumn(workspaceId, column.id, created),
      );
      return;
    }

    const patch = {
      ...(column.label !== before.label ? { label: column.label } : {}),
      ...(column.color !== before.color ? { color: column.color } : {}),
      ...(column.icon !== before.icon ? { icon: column.icon } : {}),
    };
    if (!Object.keys(patch).length) return;
    run(
      workspaceId,
      "Board non enregistré",
      async () =>
        taskColumnsApi.update(workspaceId, await resolveId(column.id), patch),
      (saved) => local.replaceTaskColumn(workspaceId, column.id, saved),
    );
  };

  const moveTaskColumn = (id: string, beforeId: string | null) => {
    const workspaceId = activeId();
    local.moveTaskColumn(id, beforeId);
    run(workspaceId, "Déplacement non enregistré", async () =>
      taskColumnsApi.move(
        workspaceId,
        await resolveId(id),
        await resolveNullable(beforeId),
      ),
    );
  };

  return {
    saveTask,
    updateTask,
    deleteTask,
    moveTask,
    sortStatus,
    saveTaskColumn,
    moveTaskColumn,
  };
}
