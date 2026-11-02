import type { Metadata } from "next";
import { LandingView } from "@/features/landing/components/landing-view";

export const metadata: Metadata = {
  title: "Tâches, calendrier et équipe dans un seul espace",
  description:
    "Avenoir rassemble votre semaine, vos priorités et votre équipe dans une seule application.",
};

export default function LandingPage() {
  return <LandingView />;
}
