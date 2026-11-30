import type { MetadataRoute } from "next";
import { APP_ROUTES, PROTECTED_ROUTES } from "@/core/config/app-routes";
import { siteUrl } from "@/core/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        ...PROTECTED_ROUTES,
        "/api/",
        APP_ROUTES.auth.forgotPassword,
        APP_ROUTES.auth.verifyOtp,
        APP_ROUTES.auth.resetPassword,
        APP_ROUTES.auth.verifyEmail,
        APP_ROUTES.auth.googleCallback,
        APP_ROUTES.invitationAccept,
      ],
    },
    sitemap: siteUrl("/sitemap.xml"),
  };
}
