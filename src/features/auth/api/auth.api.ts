import { API_ROUTES } from "@/core/api/api-routes";
import { apiRequest, apiUrl } from "@/core/api/client";
import { endpoints } from "@/core/api/endpoints";
import type {
  Credentials,
  EmailInput,
  ResetPasswordInput,
  VerifyResetCodeInput,
} from "@/core/api/endpoints/auth.endpoints";
import { useAuthStore } from "@/features/auth/store/auth-store";
import type { Session } from "@/features/auth/types";

const toSession = ({ user, accessToken }: Session): Session => ({
  user,
  accessToken,
});

let refreshInFlight: Promise<string | null> | null = null;

export const refreshSession = () => {
  refreshInFlight ??= apiRequest(endpoints.auth.refreshToken)
    .then(async (response) => {
      const session = toSession(response);
      await useAuthStore.getState().setSession(session);
      return session.accessToken;
    })
    .catch(async () => {
      await useAuthStore.getState().clearSession();
      return null;
    })
    .finally(() => {
      refreshInFlight = null;
    });
  return refreshInFlight;
};

export const authApi = {
  signIn: async (body: Credentials) =>
    toSession(await apiRequest(endpoints.auth.signIn, { body })),
  signUp: async (body: Credentials) =>
    (await apiRequest(endpoints.auth.signUp, { body })).user,
  verifyEmail: async (token: string) =>
    toSession(
      await apiRequest(endpoints.auth.verifyEmail, { body: { token } }),
    ),
  resendVerificationEmail: (body: EmailInput) =>
    apiRequest(endpoints.auth.resendVerificationEmail, { body }),
  requestResetPassword: (body: EmailInput) =>
    apiRequest(endpoints.auth.requestResetPassword, { body }),
  verifyResetCode: async (body: VerifyResetCodeInput) =>
    (await apiRequest(endpoints.auth.verifyResetCode, { body })).resetToken,
  resetPassword: (body: ResetPasswordInput) =>
    apiRequest(endpoints.auth.resetPassword, { body }),
  signOut: () => apiRequest(endpoints.auth.signOut),
  googleSignInUrl: () => apiUrl(API_ROUTES.auth.google),
};
