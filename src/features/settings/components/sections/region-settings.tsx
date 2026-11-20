"use client";

import {
  Row,
  SettingSelect,
  SettingsCard,
  useSetSetting,
} from "@/features/settings/components/settings-parts";
import { useSettings } from "@/features/settings/hooks/use-settings";
import type { Settings } from "@/features/settings/types";
import { formatTime } from "@/lib/date";
import { cn } from "@/lib/utils";

const WEEKDAY_LETTERS = ["D", "L", "M", "M", "J", "V", "S"];
const WEEKDAY_NAMES = [
  "Dimanche",
  "Lundi",
  "Mardi",
  "Mercredi",
  "Jeudi",
  "Vendredi",
  "Samedi",
];
const WEEK_START_ITEMS = { "1": "Lundi", "0": "Dimanche" };

export function RegionSettings() {
  const settings = useSettings();
  const set = useSetSetting();

  const sample = new Date();
  sample.setHours(16, 30, 0, 0);

  const orderedDays = Array.from(
    { length: 7 },
    (_, i) => (i + settings.weekStartsOn) % 7,
  );

  function toggleWeekend(day: number) {
    const days = settings.weekendDays.includes(day)
      ? settings.weekendDays.filter((d) => d !== day)
      : [...settings.weekendDays, day];
    set("weekendDays", days);
  }

  return (
    <SettingsCard>
      <Row
        title="Premier jour de la semaine"
        description="Dans les calendriers et les sélecteurs de date."
      >
        <SettingSelect
          value={String(settings.weekStartsOn)}
          items={WEEK_START_ITEMS}
          onChange={(v) => set("weekStartsOn", v === "0" ? 0 : 1)}
        />
      </Row>
      <Row
        title="Jours de week-end"
        description="Jours non travaillés, grisés dans le calendrier."
      >
        <div className="flex gap-1.5">
          {orderedDays.map((day) => {
            const active = settings.weekendDays.includes(day);
            return (
              <button
                key={day}
                type="button"
                aria-pressed={active}
                aria-label={WEEKDAY_NAMES[day]}
                title={WEEKDAY_NAMES[day]}
                onClick={() => toggleWeekend(day)}
                className={cn(
                  "flex size-9 items-center justify-center rounded-lg border text-sm font-medium transition-colors duration-150 ease-apple",
                  active
                    ? "border-primary/50 bg-primary/10 text-primary"
                    : "bg-background text-foreground hover:bg-muted",
                )}
              >
                {WEEKDAY_LETTERS[day]}
              </button>
            );
          })}
        </div>
      </Row>
      <Row
        title="Format de l'heure"
        description="Horloge sur 24 heures ou 12 heures."
      >
        <SettingSelect
          value={settings.timeFormat}
          items={{
            "24h": formatTime(sample, "24h"),
            "12h": formatTime(sample, "12h"),
          }}
          onChange={(v) => set("timeFormat", v as Settings["timeFormat"])}
        />
      </Row>
    </SettingsCard>
  );
}
