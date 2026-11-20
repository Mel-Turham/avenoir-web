"use client";

import { Switch } from "@/components/ui/switch";
import type { CalendarView } from "@/features/calendar/types";
import {
  Row,
  SettingSelect,
  SettingsCard,
  useSetSetting,
} from "@/features/settings/components/settings-parts";
import { useSettings } from "@/features/settings/hooks/use-settings";
import { formatDuration, formatHour } from "@/lib/date";

const VIEW_ITEMS: Record<CalendarView, string> = {
  day: "Jour",
  week: "Semaine",
  month: "Mois",
};
const HOUR_ITEMS = Object.fromEntries(
  Array.from({ length: 13 }, (_, i) => [String(i + 5), formatHour(i + 5)]),
);
const DURATION_ITEMS = Object.fromEntries(
  [15, 30, 45, 60, 90, 120].map((m) => [String(m), formatDuration(m)]),
);

export function CalendarSettings() {
  const settings = useSettings();
  const set = useSetSetting();

  return (
    <SettingsCard>
      <Row
        title="Vue par défaut"
        description="Vue ouverte en arrivant sur le calendrier."
      >
        <SettingSelect
          value={settings.defaultView}
          items={VIEW_ITEMS}
          onChange={(v) => set("defaultView", v as CalendarView)}
        />
      </Row>
      <Row
        title="Début de journée"
        description="Heure affichée en haut de la grille au chargement."
      >
        <SettingSelect
          value={String(settings.dayStartHour)}
          items={HOUR_ITEMS}
          onChange={(v) => set("dayStartHour", Number(v))}
        />
      </Row>
      <Row
        title="Durée par défaut"
        description="Durée d'un nouvel événement créé depuis un créneau."
      >
        <SettingSelect
          value={String(settings.defaultEventMinutes)}
          items={DURATION_ITEMS}
          onChange={(v) => set("defaultEventMinutes", Number(v))}
        />
      </Row>
      <Row
        title="Afficher les week-ends"
        description="Masque les jours de week-end dans la vue semaine."
      >
        <Switch
          checked={settings.showWeekends}
          onCheckedChange={(v) => set("showWeekends", v)}
          aria-label="Afficher les week-ends"
        />
      </Row>
    </SettingsCard>
  );
}
