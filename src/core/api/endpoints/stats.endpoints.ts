import { API_ROUTES } from "@/core/api/api-routes";
import { endpoint } from "@/core/api/endpoint";
import type { WorkspaceParams } from "@/core/api/endpoints/workspaces.endpoints";
import { buildPath } from "@/core/api/path";
import type {
  ApiSuccess,
  Paginated,
  PaginationQuery,
} from "@/shared/types/api";
import type {
  ApiCategoryStats,
  ApiDashboard,
  ApiMemberStats,
  ApiWeek,
} from "@/shared/types/dashboard";

export type DashboardResponse = ApiSuccess<{ dashboard: ApiDashboard }>;
export type TeamStatsResponse = ApiSuccess<
  Paginated<{ stats: ApiMemberStats[]; week: ApiWeek }>
>;
export type CategoryStatsResponse = ApiSuccess<
  Paginated<{
    categoryStats: ApiCategoryStats[];
    totalMinutes: number;
    week: ApiWeek;
  }>
>;

const dashboard = (params: WorkspaceParams) =>
  buildPath(API_ROUTES.stats.dashboard, params);
const team = (params: WorkspaceParams) =>
  buildPath(API_ROUTES.stats.team, params);
const categories = (params: WorkspaceParams) =>
  buildPath(API_ROUTES.stats.categories, params);

export const statsEndpoints = {
  dashboard: endpoint<DashboardResponse, never, WorkspaceParams>()(
    "get",
    dashboard,
  ),
  team: endpoint<TeamStatsResponse, never, WorkspaceParams, PaginationQuery>()(
    "get",
    team,
  ),
  categories: endpoint<
    CategoryStatsResponse,
    never,
    WorkspaceParams,
    PaginationQuery
  >()("get", categories),
};
