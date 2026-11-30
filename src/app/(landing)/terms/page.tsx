import { APP_ROUTES } from "@/core/config/app-routes";
import { TermsOfService } from "@/features/legal/components/terms-of-service";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Conditions d’utilisation",
  description:
    "Les règles d’utilisation d’Avenoir : compte, espaces de travail, contenu, services tiers et résiliation.",
  path: APP_ROUTES.terms,
});

export default function TermsPage() {
  return <TermsOfService />;
}
