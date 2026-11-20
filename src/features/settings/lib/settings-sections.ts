import {
  Building03Icon,
  Calendar03Icon,
  GlobeIcon,
  Notification03Icon,
  PaintBoardIcon,
  Plug01Icon,
  SecurityLockIcon,
  UserCircleIcon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import type { SettingsSection } from "@/core/config/app-routes";

export type SettingsSectionMeta = {
  id: SettingsSection;
  label: string;
  tabLabel?: string;
  description: string;
  icon: IconSvgElement;
};

export type SettingsGroupMeta = {
  label: string;
  sections: SettingsSectionMeta[];
};

export const SETTINGS_GROUPS: SettingsGroupMeta[] = [
  {
    label: "Compte",
    sections: [
      {
        id: "profile",
        label: "Profil",
        description: "Votre identité, visible par les membres de votre équipe.",
        icon: UserCircleIcon,
      },
      {
        id: "security",
        label: "Sécurité",
        description: "Connexion, mot de passe et suppression du compte.",
        icon: SecurityLockIcon,
      },
    ],
  },
  {
    label: "Espace de travail",
    sections: [
      {
        id: "workspace",
        label: "Espace actif",
        tabLabel: "Espace",
        description: "Nom, couleur et image de l'espace de travail actif.",
        icon: Building03Icon,
      },
    ],
  },
  {
    label: "Préférences",
    sections: [
      {
        id: "appearance",
        label: "Apparence",
        description: "Thème et couleur de l'application.",
        icon: PaintBoardIcon,
      },
      {
        id: "calendar",
        label: "Calendrier",
        description: "Comment votre planning s'affiche et se remplit.",
        icon: Calendar03Icon,
      },
      {
        id: "region",
        label: "Format régional",
        description: "Semaine, week-end et format de l'heure.",
        icon: GlobeIcon,
      },
      {
        id: "notifications",
        label: "Notifications",
        description: "Soyez prévenu avant vos événements.",
        icon: Notification03Icon,
      },
    ],
  },
  {
    label: "Intégrations",
    sections: [
      {
        id: "integrations",
        label: "Calendriers connectés",
        tabLabel: "Intégrations",
        description: "Synchronisez vos événements avec vos autres agendas.",
        icon: Plug01Icon,
      },
    ],
  },
];

export const SETTINGS_SECTION_LIST = SETTINGS_GROUPS.flatMap(
  (group) => group.sections,
);

export const SETTINGS_SECTION_META = Object.fromEntries(
  SETTINGS_GROUPS.flatMap((group) =>
    group.sections.map((section) => [section.id, section]),
  ),
) as Record<SettingsSection, SettingsSectionMeta>;
