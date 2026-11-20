import { API_ROUTES } from "@/core/api/api-routes";
import { endpoint } from "@/core/api/endpoint";
import type { ApiSuccess, MessageResponse } from "@/shared/types/api";
import type { User } from "@/shared/types/user";

export type Credentials = { email: string; password: string };
export type EmailInput = { email: string };
export type VerifyEmailInput = { token: string };
export type VerifyResetCodeInput = { email: string; code: string };
export type ResetPasswordInput = {
  resetToken: string;
  password: string;
  timeZone?: string;
};

export type SessionResponse = ApiSuccess<{ user: User; accessToken: string }>;
export type SignUpResponse = ApiSuccess<{ user: User }>;
export type ResetTokenResponse = ApiSuccess<{ resetToken: string }>;
export type AuthMessageResponse = ApiSuccess<MessageResponse>;

const publicRoute = { auth: false };

export const authEndpoints = {
  signUp: endpoint<SignUpResponse, Credentials>()(
    "post",
    API_ROUTES.auth.signUp,
    publicRoute,
  ),
  signIn: endpoint<SessionResponse, Credentials>()(
    "post",
    API_ROUTES.auth.signIn,
    publicRoute,
  ),
  verifyEmail: endpoint<SessionResponse, VerifyEmailInput>()(
    "post",
    API_ROUTES.auth.verifyEmail,
    publicRoute,
  ),
  resendVerificationEmail: endpoint<AuthMessageResponse, EmailInput>()(
    "post",
    API_ROUTES.auth.resendVerificationEmail,
    publicRoute,
  ),
  requestResetPassword: endpoint<AuthMessageResponse, EmailInput>()(
    "post",
    API_ROUTES.auth.requestResetPassword,
    publicRoute,
  ),
  verifyResetCode: endpoint<ResetTokenResponse, VerifyResetCodeInput>()(
    "post",
    API_ROUTES.auth.verifyResetCode,
    publicRoute,
  ),
  resetPassword: endpoint<AuthMessageResponse, ResetPasswordInput>()(
    "post",
    API_ROUTES.auth.resetPassword,
    publicRoute,
  ),
  refreshToken: endpoint<SessionResponse>()(
    "post",
    API_ROUTES.auth.refreshToken,
    publicRoute,
  ),
  signOut: endpoint<void>()("post", API_ROUTES.auth.signOut, publicRoute),
};
