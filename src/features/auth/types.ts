import type { User } from "@/shared/types/user";

export type SessionStatus = "pending" | "authenticated" | "guest";

export type Session = {
  user: User;
  accessToken: string;
};

export type OAuthError =
  | "google_denied"
  | "google_expired"
  | "google_invalid_state"
  | "google_failed";
