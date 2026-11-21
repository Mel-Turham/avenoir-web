import type { Metadata } from "next";
import { TermsOfService } from "@/features/legal/components/terms-of-service";

export const metadata: Metadata = {
  title: "Conditions d’utilisation",
  description:
    "Les règles d’utilisation d’Avenoir : compte, espaces de travail, contenu, services tiers et résiliation.",
};

export default function TermsPage() {
  return <TermsOfService />;
}
