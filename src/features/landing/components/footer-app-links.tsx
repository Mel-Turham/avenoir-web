"use client";

import Link from "next/link";
import { APP_ROUTES } from "@/core/config/app-routes";
import { useHasSession } from "@/features/auth/hooks/use-session";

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

  return (
    <div>
      <p className="text-sm font-semibold">Application</p>
      <ul className="mt-3 grid gap-2 text-sm text-muted-foreground">
        {APP_LINKS.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
