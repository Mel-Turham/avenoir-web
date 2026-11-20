"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { APP_ROUTES } from "@/core/config/app-routes";
import { authApi } from "@/features/auth/api/auth.api";
import { useAuthStore } from "@/features/auth/store/auth-store";
import { usePasswordResetStore } from "@/features/auth/store/password-reset-store";

const browserTimeZone = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    return undefined;
  }
};

export function useSignIn() {
  const setSession = useAuthStore((s) => s.setSession);
  return useMutation({
    mutationFn: authApi.signIn,
    onSuccess: setSession,
  });
}

export function useSignUp() {
  return useMutation({ mutationFn: authApi.signUp });
}

export function useVerifyEmail() {
  const setSession = useAuthStore((s) => s.setSession);
  return useMutation({
    mutationFn: authApi.verifyEmail,
    onSuccess: setSession,
  });
}

export function useResendVerificationEmail() {
  return useMutation({ mutationFn: authApi.resendVerificationEmail });
}

export function useRequestPasswordReset() {
  const start = usePasswordResetStore((s) => s.start);
  return useMutation({
    mutationFn: authApi.requestResetPassword,
    onSuccess: (_data, { email }) => start(email),
  });
}

export function useVerifyResetCode() {
  const setResetToken = usePasswordResetStore((s) => s.setResetToken);
  return useMutation({
    mutationFn: authApi.verifyResetCode,
    onSuccess: setResetToken,
  });
}

export function useResetPassword() {
  const resetFlow = usePasswordResetStore((s) => s.reset);
  return useMutation({
    mutationFn: (input: { resetToken: string; password: string }) =>
      authApi.resetPassword({ ...input, timeZone: browserTimeZone() }),
    onSuccess: resetFlow,
  });
}

export function useSignOut() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const clearSession = useAuthStore((s) => s.clearSession);
  return useMutation({
    mutationFn: authApi.signOut,
    onSettled: async () => {
      await clearSession();
      queryClient.clear();
      router.replace(APP_ROUTES.auth.login);
    },
  });
}
