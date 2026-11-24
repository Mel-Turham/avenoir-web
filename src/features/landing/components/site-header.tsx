import Link from "next/link";
import { Brand } from "@/components/brand/logo";
import { HeaderAuthActions } from "@/features/landing/components/landing-auth-actions";

export const SITE_NAV = [
  { href: "/#calendrier", label: "Calendrier" },
  { href: "/#taches", label: "Tâches" },
  { href: "/#equipe", label: "Équipe" },
  { href: "/#espaces", label: "Espaces" },
  { href: "/#integrations", label: "Intégrations" },
  { href: "/#a-propos", label: "À propos" },
  { href: "/#nouveautes", label: "Nouveautés" },
];

export function SiteHeader() {
  return (
    <header className="bg-background sticky top-0 z-40 border-b">
      <div className="mx-auto flex h-16 w-full max-w-344 items-center gap-3 px-4 sm:gap-8 sm:px-6">
        <Link href="/" aria-label="Avenoir, accueil" className="rounded-lg">
          <Brand size={30} nameClassName="text-xl" />
        </Link>
        <nav
          aria-label="Navigation principale"
          className="ml-auto hidden gap-6 lg:flex"
        >
          {SITE_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <span
          aria-hidden="true"
          className="hidden h-5 w-px bg-border lg:block"
        />
        <HeaderAuthActions />
      </div>
    </header>
  );
}
