import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSettingsSection, SETTINGS_SECTIONS } from "@/core/config/app-routes";
import { SettingsSectionView } from "@/features/settings/components/settings-section-view";
import { SETTINGS_SECTION_META } from "@/features/settings/lib/settings-sections";

export const instant = false;

export function generateStaticParams() {
  return SETTINGS_SECTIONS.map((section) => ({ section }));
}

export async function generateMetadata({
  params,
}: PageProps<"/settings/[section]">): Promise<Metadata> {
  const { section } = await params;
  return {
    title: isSettingsSection(section)
      ? `${SETTINGS_SECTION_META[section].label} · Paramètres`
      : "Paramètres",
  };
}

export default async function Page({
  params,
}: PageProps<"/settings/[section]">) {
  const { section } = await params;
  if (!isSettingsSection(section)) notFound();
  return <SettingsSectionView section={section} />;
}
