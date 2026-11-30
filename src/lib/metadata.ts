import type { Metadata } from "next";
import { SITE } from "@/core/config/site";

type PageMetadata = {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
  locale?: string;
  languages?: Record<string, string>;
};

export const pageMetadata = ({
  title,
  description,
  path,
  absoluteTitle = false,
  locale = SITE.locale,
  languages,
}: PageMetadata): Metadata => {
  const fullTitle = absoluteTitle ? title : `${title} · ${SITE.name}`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path, languages },
    openGraph: {
      type: "website",
      siteName: SITE.name,
      locale,
      url: path,
      title: fullTitle,
      description,
      images: [SITE.ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [SITE.ogImage],
    },
  };
};
