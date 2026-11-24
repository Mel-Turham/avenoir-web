import type { Metadata } from "next";
import { PrivacyPolicyEn } from "@/features/legal/components/privacy-policy-en";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "What data Avenoir collects, how it is used, including Google Calendar data received from Google APIs, and how to delete it.",
  alternates: { languages: { fr: "/privacy", en: "/privacy/en" } },
};

export default function PrivacyEnPage() {
  return <PrivacyPolicyEn />;
}
