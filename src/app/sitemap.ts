import type { MetadataRoute } from "next";
import { APP_ROUTES } from "@/core/config/app-routes";
import { siteUrl } from "@/core/config/site";
import { LEGAL } from "@/features/legal/legal.constants";

const PRIVACY_LANGUAGES = {
  fr: siteUrl(APP_ROUTES.privacy),
  en: siteUrl(APP_ROUTES.privacyEn),
  "x-default": siteUrl(APP_ROUTES.privacy),
};

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl(APP_ROUTES.home) },
    { url: siteUrl(APP_ROUTES.auth.signup) },
    { url: siteUrl(APP_ROUTES.auth.login) },
    {
      url: siteUrl(APP_ROUTES.privacy),
      lastModified: LEGAL.updatedAtIso,
      alternates: { languages: PRIVACY_LANGUAGES },
    },
    {
      url: siteUrl(APP_ROUTES.privacyEn),
      lastModified: LEGAL.updatedAtIso,
      alternates: { languages: PRIVACY_LANGUAGES },
    },
    { url: siteUrl(APP_ROUTES.terms), lastModified: LEGAL.updatedAtIso },
  ];
}
