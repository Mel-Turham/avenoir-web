import { describe, expect, test } from "bun:test";
import { APP_ROUTES, isKnownRoute } from "@/core/config/app-routes";

describe("isKnownRoute", () => {
  test("recognises public pages", () => {
    for (const path of [
      APP_ROUTES.home,
      APP_ROUTES.privacy,
      APP_ROUTES.privacyEn,
      APP_ROUTES.terms,
      APP_ROUTES.auth.login,
      APP_ROUTES.auth.forgotPasswordSent,
      APP_ROUTES.invitationAccept,
    ]) {
      expect(isKnownRoute(path)).toBe(true);
    }
  });

  test("recognises protected routes and their subpaths", () => {
    expect(isKnownRoute("/dashboard")).toBe(true);
    expect(isKnownRoute("/settings/profile")).toBe(true);
  });

  test("tolerates a trailing slash", () => {
    expect(isKnownRoute("/privacy/")).toBe(true);
  });

  test("rejects unknown paths", () => {
    expect(isKnownRoute("/does-not-exist")).toBe(false);
    expect(isKnownRoute("/privacy/de")).toBe(false);
    expect(isKnownRoute("/login/extra")).toBe(false);
  });
});
