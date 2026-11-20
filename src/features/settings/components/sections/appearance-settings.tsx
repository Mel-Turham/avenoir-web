"use client";

import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useTheme } from "next-themes";
import { Kbd } from "@/components/ui/kbd";
import {
  Row,
  RowText,
  SettingsCard,
  useSetSetting,
} from "@/features/settings/components/settings-parts";
import { ThemePreview } from "@/features/settings/components/theme-preview";
import { useSettings } from "@/features/settings/hooks/use-settings";
import type { AccentColor } from "@/features/settings/types";
import { COLORS } from "@/lib/colors";
import { cn } from "@/lib/utils";

const THEMES = [
  {
    id: "system",
    label: "Système",
    description: "Suit les réglages de l'appareil.",
  },
  {
    id: "light",
    label: "Clair",
    description: "Toujours l'apparence claire.",
  },
  {
    id: "dark",
    label: "Sombre",
    description: "Toujours l'apparence sombre.",
  },
] as const;

const ACCENTS: { id: AccentColor; label: string; hex: string }[] = [
  { id: "blue", label: "Bleu", hex: "#007AFF" },
  { id: "purple", label: "Violet", hex: "#AF52DE" },
  { id: "pink", label: "Rose", hex: "#FF2D55" },
  { id: "orange", label: "Orange", hex: "#FF9500" },
  { id: "green", label: "Vert", hex: "#34C759" },
  { id: "cyan", label: "Cyan", hex: "#32ADE6" },
];

export function AppearanceSettings() {
  const settings = useSettings();
  const set = useSetSetting();
  const { theme = "system", setTheme } = useTheme();

  return (
    <SettingsCard>
      <div className="p-4 sm:p-5">
        <RowText
          title="Thème"
          description={
            <>
              Appuyez sur{" "}
              <Kbd className="mx-0.5 border bg-background shadow-[0_1px_0_var(--border)]">
                D
              </Kbd>{" "}
              pour basculer entre clair et sombre.
            </>
          }
        />
        <fieldset className="mt-4 grid gap-3 sm:grid-cols-3">
          <legend className="sr-only">Thème</legend>
          {THEMES.map((option) => {
            const active = theme === option.id;
            return (
              <label
                key={option.id}
                className={cn(
                  "group cursor-pointer overflow-hidden rounded-xl border bg-background transition-[border-color,box-shadow] duration-200 ease-apple has-focus-visible:ring-2 has-focus-visible:ring-ring",
                  active
                    ? "border-primary shadow-[0_0_0_3px_color-mix(in_oklab,var(--primary)_18%,transparent)]"
                    : "hover:border-foreground/20",
                )}
              >
                <input
                  type="radio"
                  name="theme"
                  value={option.id}
                  checked={active}
                  onChange={() => setTheme(option.id)}
                  className="sr-only"
                />
                <ThemePreview theme={option.id} />
                <span className="flex items-start gap-3 border-t p-3">
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">
                      {option.label}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {option.description}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors duration-200",
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-input",
                    )}
                  >
                    {active && (
                      <HugeiconsIcon
                        icon={Tick02Icon}
                        className="size-3"
                        strokeWidth={2.5}
                      />
                    )}
                  </span>
                </span>
              </label>
            );
          })}
        </fieldset>
      </div>

      <Row
        title="Couleur d'accent"
        description="Boutons, sélection et éléments actifs."
      >
        <fieldset className="flex items-center gap-3">
          <legend className="sr-only">Couleur d'accent</legend>
          <div className="flex gap-2">
            {ACCENTS.map((accent) => {
              const active = settings.accentColor === accent.id;
              return (
                <label
                  key={accent.id}
                  title={accent.label}
                  className={cn(
                    "flex size-7 cursor-pointer items-center justify-center rounded-full text-white ring-offset-2 ring-offset-card transition-shadow duration-200 has-focus-visible:ring-2 has-focus-visible:ring-ring",
                    COLORS[accent.id].dot,
                    active && "ring-2 ring-foreground/70",
                  )}
                >
                  <input
                    type="radio"
                    name="accent"
                    value={accent.id}
                    checked={active}
                    onChange={() => set("accentColor", accent.id)}
                    className="sr-only"
                    aria-label={accent.label}
                  />
                  {active && (
                    <HugeiconsIcon
                      icon={Tick02Icon}
                      className="size-3.5"
                      strokeWidth={2.5}
                    />
                  )}
                </label>
              );
            })}
          </div>
          <span className="hidden w-16 font-mono text-xs text-muted-foreground uppercase sm:block">
            {ACCENTS.find((a) => a.id === settings.accentColor)?.hex}
          </span>
        </fieldset>
      </Row>
    </SettingsCard>
  );
}
