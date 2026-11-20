import { API_ROUTES } from "@/core/api/api-routes";
import { endpoint } from "@/core/api/endpoint";
import type { WorkspaceParams } from "@/core/api/endpoints/workspaces.endpoints";
import { buildPath } from "@/core/api/path";
import type {
  ApiSuccess,
  Paginated,
  PaginationQuery,
} from "@/shared/types/api";
import type { Category } from "@/shared/types/category";
import type { UserColor } from "@/shared/types/user";

export type CategoryParams = WorkspaceParams & { categoryId: string };

export type CreateCategoryInput = {
  name: string;
  color?: UserColor;
  description?: string | null;
};
export type UpdateCategoryInput = Partial<{
  name: string;
  color: UserColor;
  description: string | null;
}>;

export type CategoryResponse = ApiSuccess<{ category: Category }>;
export type CategoriesResponse = ApiSuccess<
  Paginated<{ categories: Category[] }>
>;
export type DeleteCategoryResponse = ApiSuccess<{
  fallbackCategoryId: string | null;
  movedTasks: number;
  movedEvents: number;
}>;

const list = (params: WorkspaceParams) =>
  buildPath(API_ROUTES.categories.list, params);
const detail = (params: CategoryParams) =>
  buildPath(API_ROUTES.categories.detail, params);

export const categoriesEndpoints = {
  list: endpoint<CategoriesResponse, never, WorkspaceParams, PaginationQuery>()(
    "get",
    list,
  ),
  create: endpoint<CategoryResponse, CreateCategoryInput, WorkspaceParams>()(
    "post",
    list,
  ),
  update: endpoint<CategoryResponse, UpdateCategoryInput, CategoryParams>()(
    "patch",
    detail,
  ),
  remove: endpoint<DeleteCategoryResponse, never, CategoryParams>()(
    "delete",
    detail,
  ),
};
