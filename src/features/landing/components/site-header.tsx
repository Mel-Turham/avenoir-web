import Link from "next/link";
import { Brand } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";

export const SITE_NAV = [
  { href: "/#calendrier", label: "Calendrier" },
  { href: "/#taches", label: "Tâches" },
  { href: "/#equipe", label: "Équipe" },
  { href: "/#espaces", label: "Espaces" },
  { href: "/#integrations", label: "Intégrations" },
  { href: "/#nouveautes", label: "Nouveautés" },
];

export function SiteHeader() {
  return (
    <header className="material-chrome sticky top-0 z-40 border-b">
      <div className="mx-auto flex h-16 w-full max-w-344 items-center gap-3 px-4 sm:gap-8 sm:px-6">
        <Link href="/" aria-label="Avenoir, accueil" className="rounded-lg">
          <Brand size={58} nameClassName="text-xl" priority />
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
        <div className="ml-auto flex items-center gap-1 sm:gap-2 lg:ml-0">
          <Button
            variant="ghost"
            render={<Link href="/login" />}
            nativeButton={false}
            className="px-2 sm:px-3.5"
          >
            Se connecter
          </Button>
          <Button render={<Link href="/signup" />} nativeButton={false}>
            <span className="sm:hidden">S’inscrire</span>
            <span className="hidden sm:inline">Créer un compte</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
