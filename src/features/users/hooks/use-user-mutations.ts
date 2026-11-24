"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import type { UpdateSettingsInput } from "@/core/api/endpoints/users.endpoints";
import { APP_ROUTES } from "@/core/config/app-routes";
import { queryKeys } from "@/core/query/query-keys";
import { useAuthStore } from "@/features/auth/store/auth-store";
import { usersApi } from "@/features/users/api/users.api";
import type { User, UserSettings } from "@/shared/types/user";

type Me = { user: User; settings: UserSettings };

function useSyncUser() {
  const queryClient = useQueryClient();
  const setUser = useAuthStore((s) => s.setUser);
  return (user: User) => {
    setUser(user);
    queryClient.setQueryData<Me>(queryKeys.users.me(), (me) =>
      me ? { ...me, user } : me,
    );
  };
}

export function useUpdateProfile() {
  const syncUser = useSyncUser();
  return useMutation({
    mutationFn: usersApi.updateProfile,
    onSuccess: syncUser,
  });
}

export function useUpdateSettings() {
  const queryClient = useQueryClient();
  const key = queryKeys.users.me();
  return useMutation({
    mutationFn: usersApi.updateSettings,
    onMutate: async (patch: UpdateSettingsInput) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<Me>(key);
      queryClient.setQueryData<Me>(key, (me) =>
        me ? { ...me, settings: { ...me.settings, ...patch } } : me,
      );
      return { previous };
    },
    onError: (_error, _patch, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous);
    },
    onSuccess: (settings) =>
      queryClient.setQueryData<Me>(key, (me) =>
        me ? { ...me, settings } : me,
      ),
  });
}

export function useUpdateAvatar() {
  const syncUser = useSyncUser();
  return useMutation({
    mutationFn: usersApi.updateAvatar,
    onSuccess: syncUser,
  });
}

export function useRemoveAvatar() {
  const syncUser = useSyncUser();
  return useMutation({
    mutationFn: usersApi.removeAvatar,
    onSuccess: syncUser,
  });
}

export function useChangePassword() {
  const syncUser = useSyncUser();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: usersApi.changePassword,
    onSuccess: async (accessToken) => {
      const { user, setSession } = useAuthStore.getState();
      if (!user) return;
      await setSession({ user: { ...user, hasPassword: true }, accessToken });
      syncUser({ ...user, hasPassword: true });
      queryClient.invalidateQueries({ queryKey: queryKeys.users.sessions() });
    },
  });
}

export function useDeleteAccount() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const clearSession = useAuthStore((s) => s.clearSession);
  return useMutation({
    mutationFn: usersApi.deleteAccount,
    onSuccess: async () => {
      await clearSession();
      queryClient.clear();
      router.replace(APP_ROUTES.auth.login);
    },
  });
}
