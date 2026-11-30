import type { MetadataRoute } from "next";
import { APP_ROUTES } from "@/core/config/app-routes";
import { siteUrl } from "@/core/config/site";

const PUBLIC_PAGES: {
  path: string;
  priority: number;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
}[] = [
  { path: APP_ROUTES.home, priority: 1, changeFrequency: "weekly" },
  { path: APP_ROUTES.auth.signup, priority: 0.8, changeFrequency: "yearly" },
  { path: APP_ROUTES.auth.login, priority: 0.6, changeFrequency: "yearly" },
  { path: APP_ROUTES.privacy, priority: 0.3, changeFrequency: "yearly" },
  { path: APP_ROUTES.privacyEn, priority: 0.3, changeFrequency: "yearly" },
  { path: APP_ROUTES.terms, priority: 0.3, changeFrequency: "yearly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PAGES.map(({ path, priority, changeFrequency }) => ({
    url: siteUrl(path),
    changeFrequency,
    priority,
  }));
}
