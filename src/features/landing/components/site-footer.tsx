import Link from "next/link";
import { Brand } from "@/components/brand/logo";
import { APP_ROUTES } from "@/core/config/app-routes";
import { SITE_NAV } from "@/features/landing/components/site-header";

const FOOTER = [
  {
    title: "Produit",
    links: SITE_NAV,
  },
  {
    title: "Application",
    links: [
      { href: APP_ROUTES.dashboard, label: "Tableau de bord" },
      { href: APP_ROUTES.calendar, label: "Calendrier" },
      { href: APP_ROUTES.tasks, label: "Tâches" },
      { href: APP_ROUTES.team, label: "Équipe" },
      { href: APP_ROUTES.settings, label: "Paramètres" },
    ],
  },
  {
    title: "Compte",
    links: [
      { href: APP_ROUTES.auth.login, label: "Se connecter" },
      { href: APP_ROUTES.auth.signup, label: "Créer un compte" },
      { href: APP_ROUTES.auth.forgotPassword, label: "Mot de passe oublié" },
    ],
  },
];

const LEGAL_LINKS = [
  { href: APP_ROUTES.privacy, label: "Confidentialité" },
  { href: APP_ROUTES.privacyEn, label: "Privacy Policy" },
  { href: APP_ROUTES.terms, label: "Conditions" },
];

export function SiteFooter() {
  return (
    <footer className="border-t bg-sidebar">
      <div className="mx-auto max-w-[86rem] px-4 sm:px-6">
        <div className="grid gap-10 py-10 md:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]">
          <div>
            <Link
              href={APP_ROUTES.home}
              aria-label="Avenoir, accueil"
              className="inline-flex rounded-xl"
            >
              <Brand size={36} nameClassName="text-2xl" />
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-6 text-muted-foreground">
              Moins de bruit. Plus d’avance.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-3">
            {FOOTER.map((column) => (
              <div key={column.title}>
                <p className="text-sm font-semibold">{column.title}</p>
                <ul className="mt-3 grid gap-2 text-sm text-muted-foreground">
                  {column.links.map((link) => (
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
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t py-5 text-sm text-muted-foreground">
          <p>© 2026 Avenoir</p>
          <nav aria-label="Informations légales" className="flex gap-5">
            {LEGAL_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
