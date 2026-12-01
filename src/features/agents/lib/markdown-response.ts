import { NextResponse } from "next/server";
import { APP_ROUTES, isKnownRoute } from "@/core/config/app-routes";
import { siteUrl } from "@/core/config/site";
import {
  MARKDOWN_CONTENT_TYPE,
  prefersMarkdown,
} from "@/features/agents/lib/content-negotiation";
import {
  homeMarkdown,
  notFoundMarkdown,
} from "@/features/agents/lib/markdown-pages";

const READ_METHODS = ["GET", "HEAD"];

const markdown = (body: string, status: number, canonical?: string) =>
  new NextResponse(body, {
    status,
    headers: {
      "content-type": MARKDOWN_CONTENT_TYPE,
      vary: "Accept",
      "cache-control": "public, max-age=0, must-revalidate",
      "x-content-type-options": "nosniff",
      ...(canonical ? { link: `<${canonical}>; rel="canonical"` } : {}),
    },
  });

export const markdownFor = (
  method: string,
  pathname: string,
  accept: string | null,
) => {
  if (!READ_METHODS.includes(method) || !prefersMarkdown(accept)) return null;
  if (pathname === APP_ROUTES.home) {
    return markdown(homeMarkdown(), 200, siteUrl(APP_ROUTES.home));
  }
  if (!isKnownRoute(pathname)) {
    return markdown(notFoundMarkdown(pathname), 404);
  }
  return null;
};
