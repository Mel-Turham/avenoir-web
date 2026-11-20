import { apiRequest } from "@/core/api/client";
import { endpoints } from "@/core/api/endpoints";
import type {
  CreateTaskColumnInput,
  SortTaskColumnInput,
  UpdateTaskColumnInput,
} from "@/core/api/endpoints/task-columns.endpoints";
import type {
  CreateTaskInput,
  UpdateTaskInput,
} from "@/core/api/endpoints/tasks.endpoints";
import { fromApiTask } from "@/features/tasks/api/task-mapper";

export const TASKS_PAGE_SIZE = 100;

export const tasksApi = {
  list: async (workspaceId: string, page: number, signal?: AbortSignal) => {
    const { tasks, pagination } = await apiRequest(endpoints.tasks.list, {
      params: { workspaceId },
      query: { page, limit: TASKS_PAGE_SIZE },
      signal,
    });
    return { tasks: tasks.map(fromApiTask), pagination };
  },
  create: async (workspaceId: string, body: CreateTaskInput) => {
    const { task } = await apiRequest(endpoints.tasks.create, {
      params: { workspaceId },
      body,
    });
    return fromApiTask(task);
  },
  update: async (
    workspaceId: string,
    taskId: string,
    body: UpdateTaskInput,
  ) => {
    const { task } = await apiRequest(endpoints.tasks.update, {
      params: { workspaceId, taskId },
      body,
    });
    return fromApiTask(task);
  },
  remove: (workspaceId: string, taskId: string) =>
    apiRequest(endpoints.tasks.remove, { params: { workspaceId, taskId } }),
  move: async (
    workspaceId: string,
    taskId: string,
    status: string,
    beforeId: string | null,
  ) => {
    const { task } = await apiRequest(endpoints.tasks.move, {
      params: { workspaceId, taskId },
      body: { status, beforeId },
    });
    return fromApiTask(task);
  },
};

export const taskColumnsApi = {
  list: async (workspaceId: string, page: number, signal?: AbortSignal) => {
    const { taskColumns, pagination } = await apiRequest(
      endpoints.taskColumns.list,
      {
        params: { workspaceId },
        query: { page, limit: TASKS_PAGE_SIZE },
        signal,
      },
    );
    return { taskColumns, pagination };
  },
  create: async (workspaceId: string, body: CreateTaskColumnInput) => {
    const { taskColumn } = await apiRequest(endpoints.taskColumns.create, {
      params: { workspaceId },
      body,
    });
    return taskColumn;
  },
  update: async (
    workspaceId: string,
    columnId: string,
    body: UpdateTaskColumnInput,
  ) => {
    const { taskColumn } = await apiRequest(endpoints.taskColumns.update, {
      params: { workspaceId, columnId },
      body,
    });
    return taskColumn;
  },
  move: async (
    workspaceId: string,
    columnId: string,
    beforeId: string | null,
  ) => {
    const { taskColumns } = await apiRequest(endpoints.taskColumns.move, {
      params: { workspaceId, columnId },
      body: { beforeId },
    });
    return taskColumns;
  },
  sort: (
    workspaceId: string,
    columnId: string,
    by: SortTaskColumnInput["by"],
  ) =>
    apiRequest(endpoints.taskColumns.sort, {
      params: { workspaceId, columnId },
      body: { by },
    }),
};
