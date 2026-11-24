import { apiRequest } from "@/core/api/client";
import { endpoints } from "@/core/api/endpoints";
import type {
  ChangePasswordInput,
  DeleteAccountInput,
  UpdateProfileInput,
  UpdateSettingsInput,
} from "@/core/api/endpoints/users.endpoints";

const AVATAR_FIELD = "avatar";
const SESSIONS_LIMIT = 100;

export const usersApi = {
  getMe: async (signal?: AbortSignal) => {
    const { user, settings } = await apiRequest(endpoints.users.getMe, {
      signal,
    });
    return { user, settings };
  },
  updateProfile: async (body: UpdateProfileInput) =>
    (await apiRequest(endpoints.users.updateMe, { body })).user,
  updateSettings: async (body: UpdateSettingsInput) =>
    (await apiRequest(endpoints.users.updateSettings, { body })).settings,
  updateAvatar: async (file: File) => {
    const body = new FormData();
    body.append(AVATAR_FIELD, file);
    return (await apiRequest(endpoints.users.updateAvatar, { body })).user;
  },
  removeAvatar: async () =>
    (await apiRequest(endpoints.users.removeAvatar)).user,
  changePassword: async (body: ChangePasswordInput) =>
    (await apiRequest(endpoints.users.changePassword, { body })).accessToken,
  deleteAccount: (body: DeleteAccountInput) =>
    apiRequest(endpoints.users.deleteMe, { body }),
  listSessions: async (signal?: AbortSignal) =>
    (
      await apiRequest(endpoints.users.listSessions, {
        query: { limit: SESSIONS_LIMIT },
        signal,
      })
    ).sessions,
  revokeSession: (sessionId: string) =>
    apiRequest(endpoints.users.revokeSession, { params: { sessionId } }),
  revokeOtherSessions: async () =>
    (await apiRequest(endpoints.users.revokeOtherSessions)).revoked,
};
