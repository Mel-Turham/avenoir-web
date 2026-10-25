"use client";

import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useTheme } from "next-themes";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Apple } from "@/components/ui/svgs/apple";
import { AppleDark } from "@/components/ui/svgs/appleDark";
import { GoogleCalendar } from "@/components/ui/svgs/googleCalendar";
import { MicrosoftOutlook } from "@/components/ui/svgs/microsoftOutlook";
import { Switch } from "@/components/ui/switch";
import type { CalendarView } from "@/features/calendar/types";
import { ThemePreview } from "@/features/settings/components/theme-preview";
import type { AccentColor, Settings } from "@/features/settings/types";
import { MemberAvatar } from "@/features/team/components/member-avatar";
import { CURRENT_USER_ID } from "@/features/team/mock";
import { COLORS } from "@/lib/colors";
import { formatDuration, formatHour, formatTime } from "@/lib/date";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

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

const VIEW_ITEMS: Record<CalendarView, string> = {
  day: "Jour",
  week: "Semaine",
  month: "Mois",
};
const WEEK_START_ITEMS = { "1": "Lundi", "0": "Dimanche" };
const HOUR_ITEMS = Object.fromEntries(
  Array.from({ length: 13 }, (_, i) => [String(i + 5), formatHour(i + 5)]),
);
const DURATION_ITEMS = Object.fromEntries(
  [15, 30, 45, 60, 90, 120].map((m) => [String(m), formatDuration(m)]),
);
const REMINDER_ITEMS: Record<string, string> = {
  "0": "Aucun rappel",
  "5": "5 minutes avant",
  "10": "10 minutes avant",
  "15": "15 minutes avant",
  "30": "30 minutes avant",
  "60": "1 heure avant",
};
const TIMEZONE_ITEMS: Record<string, string> = {
  "Europe/Paris": "Paris (UTC+1)",
  "Europe/Brussels": "Bruxelles (UTC+1)",
  "Africa/Abidjan": "Abidjan (UTC+0)",
  "Africa/Douala": "Douala (UTC+1)",
  "America/Montreal": "Montréal (UTC-5)",
};

const INTEGRATIONS = [
  {
    name: "Google Calendar",
    description: "Agendas personnels et Google Workspace.",
    logo: <GoogleCalendar className="size-5" />,
  },
  {
    name: "Outlook",
    description: "Comptes Microsoft 365 et Outlook.com.",
    logo: <MicrosoftOutlook className="size-5" />,
  },
  {
    name: "Apple Calendar",
    description: "Calendriers iCloud.",
    logo: (
      <>
        <Apple className="size-5 dark:hidden" />
        <AppleDark className="hidden size-5 dark:block" />
      </>
    ),
  },
];

export function SettingsView() {
  const { settings, updateSettings, getMember } = useAppStore();
  const { theme = "system", setTheme } = useTheme();
  const me = getMember(CURRENT_USER_ID);

  const set = <K extends keyof Settings>(key: K, value: Settings[K]) =>
    updateSettings({ ...settings, [key]: value });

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
    <div className="flex min-h-full flex-col">
      <PageHeader
        title="Paramètres"
        description="Les modifications s'appliquent immédiatement"
      />

      <div className="mx-auto flex w-full max-w-4xl flex-col gap-10 px-4 py-8 md:px-6">
        <Section
          title="Profil"
          description="Visible par les membres de votre équipe."
        >
          <Row
            title="Photo"
            description="Initiales affichées sur les événements et les tâches."
          >
            {me && <MemberAvatar member={me} size="lg" />}
          </Row>
          <Row title="Nom complet">
            <ProfileInput
              value={settings.name}
              onCommit={(name) => set("name", name)}
              ariaLabel="Nom complet"
            />
          </Row>
          <Row
            title="Email"
            description="Utilisé pour les invitations et les rappels."
          >
            <ProfileInput
              type="email"
              value={settings.email}
              onCommit={(email) => set("email", email)}
              ariaLabel="Email"
            />
          </Row>
          <Row
            title="Fuseau horaire"
            description="Les heures du calendrier sont affichées dans ce fuseau."
          >
            <SettingSelect
              value={settings.timezone}
              items={TIMEZONE_ITEMS}
              onChange={(v) => set("timezone", v)}
            />
          </Row>
        </Section>

        <Section
          title="Apparence"
          description="Thème et couleur de l'application."
        >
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
        </Section>

        <Section
          title="Calendrier"
          description="Comment votre planning s'affiche et se remplit."
        >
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
        </Section>

        <Section
          title="Format régional"
          description="Formats utilisés dans toute l'application."
        >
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
        </Section>

        <Section
          title="Notifications"
          description="Soyez prévenu avant vos événements."
        >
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
        </Section>

        <Section
          title="Calendriers connectés"
          description="Synchronisez vos événements avec vos autres agendas."
        >
          {INTEGRATIONS.map((integration) => (
            <div
              key={integration.name}
              className="flex items-center gap-4 p-4 sm:p-5"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border bg-background">
                {integration.logo}
              </span>
              <RowText
                title={integration.name}
                description={integration.description}
              />
              <div className="ml-auto flex shrink-0 items-center gap-3">
                <Badge variant="secondary" className="hidden sm:inline-flex">
                  Bientôt
                </Badge>
                <Button variant="outline" size="sm" disabled>
                  Connecter
                </Button>
              </div>
            </div>
          ))}
        </Section>
      </div>
    </div>
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className="text-xl font-semibold">{title}</h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="divide-y overflow-hidden rounded-2xl border bg-card shadow-[0_1px_2px_rgb(0_0_0/0.03)]">
        {children}
      </div>
    </section>
  );
}

function RowText({
  title,
  description,
}: {
  title: string;
  description?: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <p className="text-sm font-medium">{title}</p>
      {description && (
        <p className="text-sm text-muted-foreground">{description}</p>
      )}
    </div>
  );
}

function Row({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:p-5">
      <RowText title={title} description={description} />
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function SettingSelect({
  value,
  items,
  onChange,
}: {
  value: string;
  items: Record<string, string>;
  onChange: (value: string) => void;
}) {
  return (
    <Select items={items} value={value} onValueChange={(v) => v && onChange(v)}>
      <SelectTrigger className="h-9 w-full rounded-lg border-border bg-background sm:w-60">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {Object.entries(items).map(([id, label]) => (
          <SelectItem key={id} value={id}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function ProfileInput({
  value,
  onCommit,
  ariaLabel,
  type = "text",
}: {
  value: string;
  onCommit: (value: string) => void;
  ariaLabel: string;
  type?: string;
}) {
  const [draft, setDraft] = useState(value);

  return (
    <Input
      type={type}
      value={draft}
      aria-label={ariaLabel}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => {
        const next = draft.trim();
        if (!next || next === value) return setDraft(value);
        onCommit(next);
        toast.success("Profil mis à jour");
      }}
      onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
      className="h-9 w-full rounded-lg sm:w-60"
    />
  );
}
