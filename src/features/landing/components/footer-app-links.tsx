"use client";

import { APP_ROUTES } from "@/core/config/app-routes";
import { useHasSession } from "@/features/auth/hooks/use-session";
import { FooterColumn } from "@/features/landing/components/footer-column";

const APP_LINKS = [
  { href: APP_ROUTES.dashboard, label: "Tableau de bord" },
  { href: APP_ROUTES.calendar, label: "Calendrier" },
  { href: APP_ROUTES.tasks, label: "Tâches" },
  { href: APP_ROUTES.team, label: "Équipe" },
  { href: APP_ROUTES.settings, label: "Paramètres" },
];

export function FooterAppLinks() {
  const hasSession = useHasSession();

  if (!hasSession) return null;

  return <FooterColumn title="Application" links={APP_LINKS} />;
}
