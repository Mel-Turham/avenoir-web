import type { Metadata } from "next";
import { DashboardView } from "@/features/dashboard/components/dashboard-view";

export const metadata: Metadata = { title: "Tableau de bord" };

export const instant = false;

export default function Page() {
  return <DashboardView />;
}
