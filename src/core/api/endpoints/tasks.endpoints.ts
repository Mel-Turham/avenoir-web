import { API_ROUTES } from "@/core/api/api-routes";
import { endpoint } from "@/core/api/endpoint";
import type { WorkspaceParams } from "@/core/api/endpoints/workspaces.endpoints";
import { buildPath } from "@/core/api/path";
import type {
  ApiSuccess,
  Paginated,
  PaginationQuery,
} from "@/shared/types/api";
import type { ApiTask, TaskDueFilter, TaskPriority } from "@/shared/types/task";

export type TaskParams = WorkspaceParams & { taskId: string };

export type TaskListQuery = PaginationQuery & {
  status?: string;
  q?: string;
  due?: TaskDueFilter;
  assigneeId?: string;
  priority?: TaskPriority;
  categoryId?: string;
};

type TaskWritable = {
  title: string;
  description: string | null;
  status: string;
  priority: TaskPriority;
  completed: boolean;
  dueDate: string | null;
  dueTime: string | null;
  categoryId: string;
  assigneeId: string | null;
};

export type CreateTaskInput = Pick<TaskWritable, "title"> &
  Partial<Omit<TaskWritable, "title">>;
export type UpdateTaskInput = Partial<TaskWritable>;
export type MoveTaskInput = { status: string; beforeId: string | null };

export type TaskResponse = ApiSuccess<{ task: ApiTask }>;
export type TasksResponse = ApiSuccess<Paginated<{ tasks: ApiTask[] }>>;

const list = (params: WorkspaceParams) =>
  buildPath(API_ROUTES.tasks.list, params);
const detail = (params: TaskParams) =>
  buildPath(API_ROUTES.tasks.detail, params);
const move = (params: TaskParams) => buildPath(API_ROUTES.tasks.move, params);

export const tasksEndpoints = {
  list: endpoint<TasksResponse, never, WorkspaceParams, TaskListQuery>()(
    "get",
    list,
  ),
  create: endpoint<TaskResponse, CreateTaskInput, WorkspaceParams>()(
    "post",
    list,
  ),
  get: endpoint<TaskResponse, never, TaskParams>()("get", detail),
  update: endpoint<TaskResponse, UpdateTaskInput, TaskParams>()(
    "patch",
    detail,
  ),
  remove: endpoint<void, never, TaskParams>()("delete", detail),
  move: endpoint<TaskResponse, MoveTaskInput, TaskParams>()("post", move),
};
