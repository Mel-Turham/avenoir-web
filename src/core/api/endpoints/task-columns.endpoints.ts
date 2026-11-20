import { API_ROUTES } from "@/core/api/api-routes";
import { endpoint } from "@/core/api/endpoint";
import type { WorkspaceParams } from "@/core/api/endpoints/workspaces.endpoints";
import { buildPath } from "@/core/api/path";
import type {
  ApiSuccess,
  Paginated,
  PaginationQuery,
} from "@/shared/types/api";
import type { ApiTaskColumn } from "@/shared/types/task";

export type TaskColumnParams = WorkspaceParams & { columnId: string };

export type CreateTaskColumnInput = Omit<ApiTaskColumn, "id">;
export type UpdateTaskColumnInput = Partial<CreateTaskColumnInput>;
export type MoveTaskColumnInput = { beforeId: string | null };
export type SortTaskColumnInput = { by: "priority" | "due" };

export type TaskColumnResponse = ApiSuccess<{ taskColumn: ApiTaskColumn }>;
export type TaskColumnsResponse = ApiSuccess<
  Paginated<{ taskColumns: ApiTaskColumn[] }>
>;
export type MovedTaskColumnsResponse = ApiSuccess<{
  taskColumns: ApiTaskColumn[];
}>;
export type SortedTaskColumnResponse = ApiSuccess<{
  taskColumn: ApiTaskColumn;
  sortedTasks: number;
}>;

const list = (params: WorkspaceParams) =>
  buildPath(API_ROUTES.taskColumns.list, params);
const detail = (params: TaskColumnParams) =>
  buildPath(API_ROUTES.taskColumns.detail, params);
const move = (params: TaskColumnParams) =>
  buildPath(API_ROUTES.taskColumns.move, params);
const sort = (params: TaskColumnParams) =>
  buildPath(API_ROUTES.taskColumns.sort, params);

export const taskColumnsEndpoints = {
  list: endpoint<
    TaskColumnsResponse,
    never,
    WorkspaceParams,
    PaginationQuery
  >()("get", list),
  create: endpoint<
    TaskColumnResponse,
    CreateTaskColumnInput,
    WorkspaceParams
  >()("post", list),
  update: endpoint<
    TaskColumnResponse,
    UpdateTaskColumnInput,
    TaskColumnParams
  >()("patch", detail),
  move: endpoint<
    MovedTaskColumnsResponse,
    MoveTaskColumnInput,
    TaskColumnParams
  >()("post", move),
  sort: endpoint<
    SortedTaskColumnResponse,
    SortTaskColumnInput,
    TaskColumnParams
  >()("post", sort),
};
