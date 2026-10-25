import type { Metadata } from "next";
import { SettingsView } from "@/features/settings/components/settings-view";

export const metadata: Metadata = { title: "Paramètres" };

export const instant = false;

export default function Page() {
  return <SettingsView />;
}
