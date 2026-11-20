import { apiRequest } from "@/core/api/client";
import { endpoints } from "@/core/api/endpoints";
import type {
  CreateCategoryInput,
  UpdateCategoryInput,
} from "@/core/api/endpoints/categories.endpoints";

export const CATEGORIES_PAGE_SIZE = 100;

export const categoriesApi = {
  list: async (workspaceId: string, page: number, signal?: AbortSignal) => {
    const { categories, pagination } = await apiRequest(
      endpoints.categories.list,
      {
        params: { workspaceId },
        query: { page, limit: CATEGORIES_PAGE_SIZE },
        signal,
      },
    );
    return { categories, pagination };
  },
  create: async (workspaceId: string, body: CreateCategoryInput) =>
    (
      await apiRequest(endpoints.categories.create, {
        params: { workspaceId },
        body,
      })
    ).category,
  update: async (
    workspaceId: string,
    categoryId: string,
    body: UpdateCategoryInput,
  ) =>
    (
      await apiRequest(endpoints.categories.update, {
        params: { workspaceId, categoryId },
        body,
      })
    ).category,
  remove: async (workspaceId: string, categoryId: string) => {
    const { fallbackCategoryId, movedTasks, movedEvents } = await apiRequest(
      endpoints.categories.remove,
      { params: { workspaceId, categoryId } },
    );
    return { fallbackCategoryId, movedTasks, movedEvents };
  },
};
