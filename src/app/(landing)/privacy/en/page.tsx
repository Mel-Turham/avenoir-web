import { APP_ROUTES } from "@/core/config/app-routes";
import { PrivacyPolicyEn } from "@/features/legal/components/privacy-policy-en";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "What data Avenoir collects, how it is used, including Google Calendar data received from Google APIs, and how to delete it.",
  path: APP_ROUTES.privacyEn,
  locale: "en_US",
  languages: {
    fr: APP_ROUTES.privacy,
    en: APP_ROUTES.privacyEn,
    "x-default": APP_ROUTES.privacy,
  },
});

export default function PrivacyEnPage() {
  return <PrivacyPolicyEn />;
}
