import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { Brand, Logo } from "@/components/brand/logo";
import { ThemedImage } from "@/components/themed-image";
import { Button } from "@/components/ui/button";
import { ChangelogTimeline } from "@/features/landing/components/changelog-timeline";
import {
  FeatureSection,
  type FeatureSectionProps,
} from "@/features/landing/components/feature-section";
import {
  FigCubes,
  FigSlices,
  FigStack,
} from "@/features/landing/components/fig-illustrations";
import { HeroSection } from "@/features/landing/components/hero-section";
import { IntegrationsSection } from "@/features/landing/components/integrations-section";
import { Reveal } from "@/features/landing/components/reveal";
import {
  SITE_NAV,
  SiteHeader,
} from "@/features/landing/components/site-header";

const FIGURES = [
  {
    fig: "FIG 0.1",
    Illustration: FigStack,
    title: "Tout au même endroit",
    description:
      "Événements, tâches et équipe partagent le même espace. Plus besoin de passer d’un outil à l’autre.",
  },
  {
    fig: "FIG 0.2",
    Illustration: FigCubes,
    title: "Organisé par contexte",
    description:
      "Séparez le personnel et le travail avec des espaces et des catégories qui gardent chaque chose à sa place.",
  },
  {
    fig: "FIG 0.3",
    Illustration: FigSlices,
    title: "Pensé pour avancer",
    description:
      "Glissez, cochez, filtrez. Les gestes sont directs pour que planifier ne devienne pas une tâche de plus.",
  },
];

const SECTIONS: FeatureSectionProps[] = [
  {
    id: "calendrier",
    title: ["Calendrier", "et planning"],
    description:
      "Passez du jour au mois en un clic. Cliquez sur un créneau pour créer un événement et faites-le glisser pour le déplacer au quart d’heure près.",
    main: { name: "calendar-month", width: 2880, height: 2000 },
    overlay: {
      name: "event-dialog",
      width: 1024,
      height: 1480,
      className: "w-[58%] sm:w-[400px]",
    },
    features: [
      {
        title: "Jour, semaine et mois",
        description:
          "Trois vues pour zoomer sur une journée ou prendre du recul sur le mois.",
      },
      {
        title: "Glisser-déposer",
        description:
          "Déplacez événements et tâches, avec la nouvelle heure affichée pendant le geste.",
      },
      {
        title: "Tâches dans la grille",
        description:
          "Une tâche datée apparaît à son heure, ou sur la ligne Journée si elle n’en a pas.",
      },
      {
        title: "Panneau À venir",
        description:
          "Un mini-calendrier et vos prochains événements, à portée de main.",
      },
      {
        title: "Statuts d’événement",
        description:
          "Confirmé, À confirmer ou Annulé : l’état se voit directement sur la carte.",
      },
      {
        title: "Filtre par catégorie",
        description:
          "Affichez seulement ce qui compte, et masquez les tâches en un clic.",
      },
    ],
  },
  {
    id: "taches",
    title: ["Tâches", "et priorités"],
    description:
      "Suivez votre travail en tableau ou en liste. Priorités, échéances et responsables restent visibles, sans ouvrir chaque tâche.",
    main: { name: "tasks", width: 2320, height: 1800 },
    overlay: {
      name: "task-detail",
      width: 892,
      height: 1964,
      className: "w-[58%] sm:w-[400px]",
    },
    features: [
      {
        title: "Tableau ou liste",
        description:
          "Changez de vue selon le moment, et glissez une tâche d’une colonne à l’autre.",
      },
      {
        title: "Filtres combinés",
        description:
          "Croisez échéance, personne assignée, priorité, catégorie et recherche.",
      },
      {
        title: "Ajout rapide",
        description:
          "Créez une tâche directement dans sa colonne, sans ouvrir de fenêtre.",
      },
      {
        title: "Tâches en retard",
        description:
          "Une échéance dépassée se repère tout de suite et se retrouve via un filtre.",
      },
      {
        title: "Tri par colonne",
        description: "Rangez une colonne par priorité ou par échéance.",
      },
      {
        title: "Modifications en un clic",
        description:
          "Changez la priorité, la personne ou l’échéance depuis la carte.",
      },
    ],
  },
  {
    id: "equipe",
    title: ["Équipe", "et charge"],
    description:
      "Voyez qui est disponible maintenant et la charge de chacun sur la semaine, avant de planifier quoi que ce soit.",
    main: { name: "team-page", width: 3000, height: 1600 },
    overlay: {
      name: "member-sheet",
      width: 892,
      height: 2164,
      className: "w-[58%] sm:w-[400px]",
    },
    features: [
      {
        title: "Disponibilité automatique",
        description:
          "Le statut suit le calendrier : occupé pendant un événement, absent en congé.",
      },
      {
        title: "Charge de la semaine",
        description:
          "Le temps planifié de chaque membre, jour par jour et en un coup d’œil.",
      },
      {
        title: "Cartes ou liste",
        description:
          "Une vue visuelle ou un tableau triable, selon ce que vous cherchez.",
      },
      {
        title: "Recherche et équipes",
        description:
          "Retrouvez quelqu’un par nom, rôle ou ville, ou filtrez par équipe.",
      },
      {
        title: "Fiche membre",
        description:
          "Les coordonnées, les horaires, les prochains événements et les tâches de chacun.",
      },
      {
        title: "Contact direct",
        description:
          "Copiez une adresse, envoyez un email ou appelez depuis la fiche.",
      },
    ],
  },
  {
    id: "espaces",
    title: ["Espaces", "et organisation"],
    description:
      "Gardez un espace personnel et créez-en d’autres pour vos équipes. Des catégories en couleur montrent où part votre temps.",
    main: { name: "categories", width: 2320, height: 1800 },
    overlay: {
      name: "workspaces",
      width: 576,
      height: 488,
      className: "top-10! bottom-auto! w-[70%] rounded-xl sm:w-[400px]",
    },
    features: [
      {
        title: "Espaces de travail",
        description:
          "Changez d’espace depuis le logo. Chacun garde ses événements et ses tâches.",
      },
      {
        title: "Catégories en couleur",
        description:
          "Créez, dupliquez et colorez vos catégories pour vos événements et vos tâches.",
      },
      {
        title: "Répartition du temps",
        description:
          "Un graphique montre la part de chaque catégorie sur la semaine.",
      },
      {
        title: "Tableau de bord",
        description:
          "L’agenda du jour, votre charge et les tâches prioritaires sur un écran.",
      },
      {
        title: "Thème et accent",
        description:
          "Clair, sombre ou système, avec la couleur d’accent de votre choix.",
      },
      {
        title: "Réglages du calendrier",
        description:
          "Vue par défaut, début de journée, week-ends et format de l’heure.",
      },
    ],
  },
];

const FOOTER = [
  {
    title: "Produit",
    links: SITE_NAV,
  },
  {
    title: "Application",
    links: [
      { href: "/dashboard", label: "Tableau de bord" },
      { href: "/calendar", label: "Calendrier" },
      { href: "/tasks", label: "Tâches" },
      { href: "/team", label: "Équipe" },
      { href: "/settings", label: "Paramètres" },
    ],
  },
  {
    title: "Compte",
    links: [
      { href: "/login", label: "Se connecter" },
      { href: "/signup", label: "Créer un compte" },
      { href: "/forgot-password", label: "Mot de passe oublié" },
    ],
  },
];

export function LandingView() {
  return (
    <>
      <SiteHeader />

      <main>
        <HeroSection />

        <section className="py-20 lg:py-32">
          <div className="mx-auto max-w-[86rem] px-4 sm:px-6">
            <Reveal>
              <p className="max-w-5xl text-3xl leading-[1.15] font-semibold tracking-[-0.03em] sm:text-5xl">
                Un seul espace pour votre semaine.{" "}
                <span className="text-muted-foreground">
                  Avenoir réunit ce qui était éparpillé, pour que vous sachiez à
                  tout moment quoi faire ensuite.
                </span>
              </p>
            </Reveal>
            <div className="mt-16 grid gap-12 md:grid-cols-3 md:gap-0 lg:mt-24">
              {FIGURES.map(({ fig, Illustration, title, description }) => (
                <div
                  key={fig}
                  className="md:border-l md:px-8 md:first:border-l-0 md:first:pl-0"
                >
                  <p className="font-mono text-xs text-muted-foreground">
                    {fig}
                  </p>
                  <div className="my-8">
                    <Illustration />
                  </div>
                  <h3 className="text-base font-semibold">{title}</h3>
                  <p className="mt-2 max-w-sm text-base leading-6 text-muted-foreground">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {SECTIONS.map((section) => (
          <FeatureSection key={section.id} {...section} />
        ))}

        <IntegrationsSection />

        <section
          id="nouveautes"
          className="scroll-mt-16 border-t py-20 lg:py-28"
        >
          <div className="mx-auto max-w-[86rem] px-4 sm:px-6">
            <Reveal>
              <h2 className="text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">
                Nouveautés
              </h2>
            </Reveal>
            <ChangelogTimeline />
          </div>
        </section>

        <section className="border-t py-20 lg:py-28">
          <div className="mx-auto max-w-[86rem] px-4 sm:px-6">
            <Reveal className="grid gap-5 lg:grid-cols-[2fr_1fr]">
              <article className="surface-shell flex">
                <div className="surface-card relative flex min-h-80 w-full flex-col justify-between overflow-hidden p-6 sm:min-h-[26rem] sm:p-8">
                  <Logo
                    size={420}
                    className="pointer-events-none absolute -right-16 -bottom-24 opacity-[0.06] grayscale"
                  />
                  <p className="relative max-w-2xl text-3xl leading-[1.15] font-semibold tracking-[-0.025em] sm:text-4xl">
                    Une bonne journée commence quand on sait quoi faire ensuite.
                  </p>
                  <p className="relative text-sm text-muted-foreground">
                    Notre principe
                  </p>
                </div>
              </article>
              <article className="surface-shell flex">
                <div className="surface-card flex min-h-80 w-full flex-col justify-between bg-primary p-6 text-primary-foreground sm:min-h-[26rem] sm:p-8">
                  <p className="text-3xl leading-[1.15] font-semibold tracking-[-0.025em] sm:text-4xl">
                    Moins d’outils. Moins de bruit. Plus d’avance.
                  </p>
                  <p className="text-sm opacity-75">Notre promesse</p>
                </div>
              </article>
            </Reveal>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-sm text-muted-foreground">
              <p>Événements, tâches et équipe, réunis dans un seul espace.</p>
              <Link
                href="/signup"
                className="group inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
              >
                Créer un compte
                <HugeiconsIcon
                  icon={ArrowRight02Icon}
                  className="size-4 transition-transform duration-200 ease-apple group-hover:translate-x-0.5"
                />
              </Link>
            </div>
          </div>
        </section>

        <section className="pb-20 lg:pb-28">
          <div className="mx-auto max-w-[86rem] px-4 sm:px-6">
            <Reveal className="surface-shell">
              <div className="surface-card relative overflow-hidden">
                <div
                  aria-hidden="true"
                  className="hero-backdrop absolute inset-0 opacity-70"
                />
                <div className="relative grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                  <div className="p-8 sm:p-12 lg:py-20 lg:pr-0">
                    <Logo size={52} />
                    <h2 className="mt-8 text-4xl leading-[1.05] font-semibold tracking-[-0.04em] sm:text-5xl xl:text-6xl">
                      Votre semaine.
                      <span className="block text-muted-foreground">
                        Dès aujourd’hui.
                      </span>
                    </h2>
                    <p className="mt-6 max-w-md text-lg leading-7 text-muted-foreground">
                      Créez votre compte et retrouvez vos événements, vos tâches
                      et votre équipe au même endroit.
                    </p>
                    <div className="mt-8 flex flex-wrap gap-3">
                      <Button
                        render={<Link href="/signup" />}
                        nativeButton={false}
                        className="group"
                      >
                        Créer un compte
                        <HugeiconsIcon
                          icon={ArrowRight02Icon}
                          className="transition-transform duration-200 ease-apple group-hover:translate-x-0.5"
                        />
                      </Button>
                      <Button
                        variant="outline"
                        render={<Link href="/login" />}
                        nativeButton={false}
                      >
                        Se connecter
                      </Button>
                    </div>
                  </div>
                  <div
                    aria-hidden="true"
                    className="relative hidden h-[34rem] overflow-hidden [mask-image:linear-gradient(to_bottom,black_70%,transparent)] lg:block"
                  >
                    <ThemedImage
                      lightSrc="/landing/calendar-light.webp"
                      darkSrc="/landing/calendar-dark.webp"
                      alt=""
                      width={2880}
                      height={2000}
                      sizes="1000px"
                      className="absolute top-12 left-8 h-auto w-[1000px] max-w-none rounded-xl border shadow-float"
                    />
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="border-t bg-sidebar">
        <div className="mx-auto max-w-[86rem] px-4 sm:px-6">
          <div className="grid gap-10 py-10 md:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]">
            <div>
              <Link
                href="/"
                aria-label="Avenoir, accueil"
                className="inline-flex rounded-xl"
              >
                <Brand size={52} nameClassName="text-3xl" />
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
            <div className="flex gap-5">
              <Link
                href="/privacy"
                className="transition-colors hover:text-foreground"
              >
                Confidentialité
              </Link>
              <Link
                href="/terms"
                className="transition-colors hover:text-foreground"
              >
                Conditions
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
