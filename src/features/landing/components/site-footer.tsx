import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { Brand, Logo } from "@/components/brand/logo";
import { APP_ROUTES } from "@/core/config/app-routes";
import { FooterAppLinks } from "@/features/landing/components/footer-app-links";
import { FooterColumn } from "@/features/landing/components/footer-column";

const PRODUCT_LINKS = [
  { href: "/#calendrier", label: "Calendrier" },
  { href: "/#taches", label: "Tâches" },
  { href: "/#espaces", label: "Espaces" },
];

const COLLABORATION_LINKS = [
  { href: "/#equipe", label: "Équipe" },
  { href: "/#messagerie", label: "Messagerie" },
  { href: "/#emails", label: "E-mails" },
  { href: "/#integrations", label: "Intégrations" },
];

const DISCOVER_LINKS = [
  { href: "/#a-propos", label: "À propos" },
  { href: "/#nouveautes", label: "Nouveautés" },
];

const LEGAL_LINKS = [
  { href: APP_ROUTES.privacy, label: "Confidentialité" },
  { href: APP_ROUTES.privacyEn, label: "Privacy Policy" },
  { href: APP_ROUTES.terms, label: "Conditions" },
];

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden border-t bg-sidebar">
      <div className="mx-auto max-w-[86rem] px-4 sm:px-6">
        <div className="grid gap-12 pt-12 sm:pt-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div className="max-w-sm">
            <Link
              href={APP_ROUTES.home}
              aria-label="Avenoir, accueil"
              className="inline-flex rounded-xl"
            >
              <Brand size={36} nameClassName="text-2xl" />
            </Link>
            <p className="mt-5 text-[15px] leading-6 text-muted-foreground">
              Événements, tâches et équipe, réunis dans un seul espace. Moins de
              bruit, plus d’avance.
            </p>
            <Link
              href="/#nouveautes"
              className="group mt-6 inline-flex items-center gap-2 rounded-full border bg-background py-1 pr-3 pl-1 text-sm shadow-shell transition-colors duration-200 ease-apple hover:border-system-blue/40"
            >
              <span className="rounded-full bg-system-blue/12 px-2 py-0.5 text-xs font-medium text-system-blue-text">
                Nouveau
              </span>
              <span className="text-muted-foreground transition-colors group-hover:text-foreground">
                Tâches dans le calendrier
              </span>
              <HugeiconsIcon
                icon={ArrowRight02Icon}
                className="size-3.5 text-muted-foreground transition-transform duration-200 ease-apple group-hover:translate-x-0.5"
              />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]">
            <FooterColumn title="Produit" links={PRODUCT_LINKS} />
            <FooterColumn title="Collaboration" links={COLLABORATION_LINKS} />
            <FooterColumn title="Découvrir" links={DISCOVER_LINKS} />
            <FooterAppLinks />
            <FooterColumn title="Légal" links={LEGAL_LINKS} />
          </div>
        </div>

        <div
          aria-hidden="true"
          className="footer-emboss mt-10 flex items-center gap-[0.12em] text-[min(21.5vw,20.25rem)] leading-none font-semibold tracking-[-0.055em] select-none sm:mt-14"
        >
          <Logo variant="mark" className="h-[0.72em] w-auto text-current" />
          <span className="-translate-y-[0.02em]">Avenoir</span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 pb-6 text-sm text-muted-foreground">
          <p>© 2026 Avenoir. Tous droits réservés.</p>
          <p>Conçu pour avancer, une journée à la fois.</p>
        </div>
      </div>

      <div aria-hidden="true" className="footer-band h-20 sm:h-28" />
    </footer>
  );
}
