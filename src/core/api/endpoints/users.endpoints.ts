import { API_ROUTES } from "@/core/api/api-routes";
import { endpoint } from "@/core/api/endpoint";
import { buildPath } from "@/core/api/path";
import type {
  ApiSuccess,
  Paginated,
  PaginationQuery,
} from "@/shared/types/api";
import type { ApiSession } from "@/shared/types/session";
import type { User, UserSettings } from "@/shared/types/user";

export type UpdateProfileInput = Partial<
  Pick<
    User,
    | "name"
    | "username"
    | "phone"
    | "location"
    | "color"
    | "status"
    | "workHours"
    | "timezone"
  >
>;
export type UpdateSettingsInput = Partial<UserSettings>;
export type ChangePasswordInput = {
  currentPassword?: string;
  newPassword: string;
};
export type DeleteAccountInput = { password?: string; confirm: "SUPPRIMER" };

export type MeResponse = ApiSuccess<{ user: User; settings: UserSettings }>;
export type UserResponse = ApiSuccess<{ user: User }>;
export type SettingsResponse = ApiSuccess<{ settings: UserSettings }>;
export type AccessTokenResponse = ApiSuccess<{ accessToken: string }>;
export type SessionsResponse = ApiSuccess<
  Paginated<{ sessions: ApiSession[] }>
>;
export type SessionParams = { sessionId: string };
export type RevokeOtherSessionsResponse = ApiSuccess<{ revoked: number }>;

export const usersEndpoints = {
  getMe: endpoint<MeResponse>()("get", API_ROUTES.users.me),
  updateMe: endpoint<UserResponse, UpdateProfileInput>()(
    "patch",
    API_ROUTES.users.me,
  ),
  deleteMe: endpoint<void, DeleteAccountInput>()("delete", API_ROUTES.users.me),
  updateAvatar: endpoint<UserResponse, FormData>()(
    "put",
    API_ROUTES.users.avatar,
  ),
  removeAvatar: endpoint<UserResponse>()("delete", API_ROUTES.users.avatar),
  getSettings: endpoint<SettingsResponse>()("get", API_ROUTES.users.settings),
  updateSettings: endpoint<SettingsResponse, UpdateSettingsInput>()(
    "patch",
    API_ROUTES.users.settings,
  ),
  changePassword: endpoint<AccessTokenResponse, ChangePasswordInput>()(
    "patch",
    API_ROUTES.users.password,
  ),
  listSessions: endpoint<SessionsResponse, never, never, PaginationQuery>()(
    "get",
    API_ROUTES.users.sessions,
  ),
  revokeOtherSessions: endpoint<RevokeOtherSessionsResponse>()(
    "delete",
    API_ROUTES.users.sessions,
  ),
  revokeSession: endpoint<void, never, SessionParams>()(
    "delete",
    (params: SessionParams) => buildPath(API_ROUTES.users.session, params),
  ),
};
