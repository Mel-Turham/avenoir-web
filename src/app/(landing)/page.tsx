import { JsonLd } from "@/components/json-ld";
import { APP_ROUTES } from "@/core/config/app-routes";
import { SITE } from "@/core/config/site";
import { LandingView } from "@/features/landing/components/landing-view";
import { landingStructuredData } from "@/features/landing/lib/structured-data";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: SITE.title,
  description: SITE.description,
  path: APP_ROUTES.home,
  absoluteTitle: true,
});

export default function LandingPage() {
  return (
    <>
      <JsonLd data={landingStructuredData} />
      <LandingView />
    </>
  );
}
