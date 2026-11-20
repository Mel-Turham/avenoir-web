import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSettingsSection, SETTINGS_SECTIONS } from "@/core/config/app-routes";
import { SettingsSectionView } from "@/features/settings/components/settings-section-view";

export const instant = false;

export function generateStaticParams() {
  return SETTINGS_SECTIONS.map((section) => ({ section }));
}

export const metadata: Metadata = { title: "Paramètres" };

export default async function Page({
  params,
}: PageProps<"/settings/[section]">) {
  const { section } = await params;
  if (!isSettingsSection(section)) notFound();
  return <SettingsSectionView section={section} />;
}
