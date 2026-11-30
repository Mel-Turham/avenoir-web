import { APP_ROUTES } from "@/core/config/app-routes";
import { PrivacyPolicy } from "@/features/legal/components/privacy-policy";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Politique de confidentialité",
  description:
    "Quelles données Avenoir collecte, comment elles sont utilisées, y compris les données Google Calendar, et comment les supprimer.",
  path: APP_ROUTES.privacy,
  languages: {
    fr: APP_ROUTES.privacy,
    en: APP_ROUTES.privacyEn,
    "x-default": APP_ROUTES.privacy,
  },
});

export default function PrivacyPage() {
  return <PrivacyPolicy />;
}
