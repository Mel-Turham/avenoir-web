"use client";

import type { ComponentType } from "react";
import type { SettingsSection } from "@/core/config/app-routes";
import { AppearanceSettings } from "@/features/settings/components/sections/appearance-settings";
import { CalendarSettings } from "@/features/settings/components/sections/calendar-settings";
import { IntegrationsSettings } from "@/features/settings/components/sections/integrations-settings";
import { NotificationsSettings } from "@/features/settings/components/sections/notifications-settings";
import { ProfileSettings } from "@/features/settings/components/sections/profile-settings";
import { RegionSettings } from "@/features/settings/components/sections/region-settings";
import { SecuritySettings } from "@/features/settings/components/sections/security-settings";
import { WorkspaceSettings } from "@/features/settings/components/sections/workspace-settings";
import { SettingsSectionSkeleton } from "@/features/settings/components/settings-skeleton";
import { useMe } from "@/features/users/hooks/use-me";
import { SETTINGS_SECTION_META } from "@/features/settings/lib/settings-sections";

const SECTION_VIEWS: Record<SettingsSection, ComponentType> = {
  profile: ProfileSettings,
  security: SecuritySettings,
  workspace: WorkspaceSettings,
  appearance: AppearanceSettings,
  calendar: CalendarSettings,
  region: RegionSettings,
  notifications: NotificationsSettings,
  integrations: IntegrationsSettings,
};

export function SettingsSectionView({ section }: { section: SettingsSection }) {
  const meta = SETTINGS_SECTION_META[section];
  const View = SECTION_VIEWS[section];
  const { isPending } = useMe();
  const loading = isPending && section !== "workspace";

  return (
    <div className="flex animate-tab-in flex-col gap-8">
      <div className="border-b pb-5">
        <h2 className="text-xl font-semibold tracking-tight">{meta.label}</h2>
        <p className="text-sm text-muted-foreground">{meta.description}</p>
      </div>
      {loading ? <SettingsSectionSkeleton /> : <View />}
    </div>
  );
}
