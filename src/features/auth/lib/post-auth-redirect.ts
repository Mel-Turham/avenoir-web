import { REDIRECT_PARAM, safeRedirect } from "@/core/config/app-routes";

export const postAuthRedirect = () =>
  safeRedirect(
    typeof window === "undefined"
      ? null
      : new URLSearchParams(window.location.search).get(REDIRECT_PARAM),
  );
