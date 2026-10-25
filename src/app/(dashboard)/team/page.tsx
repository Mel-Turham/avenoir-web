import type { Metadata } from "next";
import { TeamView } from "@/features/team/components/team-view";

export const metadata: Metadata = { title: "Équipe" };

export const instant = false;

export default function Page() {
  return <TeamView />;
}
