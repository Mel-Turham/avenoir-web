import type { Metadata } from "next";
import { PrivacyPolicy } from "@/features/legal/components/privacy-policy";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description:
    "Quelles données Avenoir collecte, comment elles sont utilisées, y compris les données Google Calendar, et comment les supprimer.",
  alternates: { languages: { fr: "/privacy", en: "/privacy/en" } },
};

export default function PrivacyPage() {
  return <PrivacyPolicy />;
}
