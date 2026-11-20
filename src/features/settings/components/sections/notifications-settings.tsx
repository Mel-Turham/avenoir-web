"use client";

import { Switch } from "@/components/ui/switch";
import {
  Row,
  SettingSelect,
  SettingsCard,
  useSetSetting,
} from "@/features/settings/components/settings-parts";
import { useSettings } from "@/features/settings/hooks/use-settings";

const REMINDER_ITEMS: Record<string, string> = {
  "0": "Aucun rappel",
  "5": "5 minutes avant",
  "10": "10 minutes avant",
  "15": "15 minutes avant",
  "30": "30 minutes avant",
  "60": "1 heure avant",
};

export function NotificationsSettings() {
  const settings = useSettings();
  const set = useSetSetting();

  return (
    <SettingsCard>
      <Row
        title="Rappel par défaut"
        description="Ajouté automatiquement aux nouveaux événements."
      >
        <SettingSelect
          value={String(settings.reminderMinutes)}
          items={REMINDER_ITEMS}
          onChange={(v) => set("reminderMinutes", Number(v))}
        />
      </Row>
      <Row
        title="Résumé quotidien par email"
        description="Votre agenda du jour, chaque matin."
      >
        <Switch
          checked={settings.notifyEmail}
          onCheckedChange={(v) => set("notifyEmail", v)}
          aria-label="Résumé quotidien par email"
        />
      </Row>
      <Row
        title="Notifications du navigateur"
        description="Une alerte au moment du rappel."
      >
        <Switch
          checked={settings.notifyPush}
          onCheckedChange={(v) => set("notifyPush", v)}
          aria-label="Notifications du navigateur"
        />
      </Row>
    </SettingsCard>
  );
}
