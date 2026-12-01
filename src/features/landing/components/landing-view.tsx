import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { ThemedImage } from "@/components/themed-image";
import { Button } from "@/components/ui/button";
import { AboutSection } from "@/features/landing/components/about-section";
import { ChangelogTimeline } from "@/features/landing/components/changelog-timeline";
import { FeatureSection } from "@/features/landing/components/feature-section";
import {
  FigCubes,
  FigSlices,
  FigStack,
} from "@/features/landing/components/fig-illustrations";
import { HeroSection } from "@/features/landing/components/hero-section";
import { IntegrationsSection } from "@/features/landing/components/integrations-section";
import { CtaAuthActions } from "@/features/landing/components/landing-auth-actions";
import { Reveal } from "@/features/landing/components/reveal";
import { SiteFooter } from "@/features/landing/components/site-footer";
import { SiteHeader } from "@/features/landing/components/site-header";
import {
  LANDING_FIGURES,
  LANDING_INTRO,
  LANDING_SECTIONS,
} from "@/features/landing/lib/landing-content";

const ILLUSTRATIONS = {
  "FIG 0.1": FigStack,
  "FIG 0.2": FigCubes,
  "FIG 0.3": FigSlices,
} as const;

export function LandingView() {
  return (
    <>
      <SiteHeader />

      <main>
        <HeroSection />

        <section className="py-20 lg:py-32">
          <div className="mx-auto max-w-[86rem] px-4 sm:px-6">
            <Reveal>
              <h2 className="max-w-5xl text-3xl leading-[1.15] font-semibold tracking-[-0.03em] sm:text-5xl">
                {LANDING_INTRO.title}{" "}
                <span className="text-muted-foreground">
                  {LANDING_INTRO.description}
                </span>
              </h2>
            </Reveal>
            <div className="mt-16 grid gap-12 md:grid-cols-3 md:gap-0 lg:mt-24">
              {LANDING_FIGURES.map(({ fig, title, description }) => {
                const Illustration = ILLUSTRATIONS[fig];
                return (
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
                );
              })}
            </div>
          </div>
        </section>

        {LANDING_SECTIONS.map((section) => (
          <FeatureSection key={section.id} {...section} />
        ))}

        <IntegrationsSection />

        <AboutSection />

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
                    variant="mark"
                    className="pointer-events-none absolute -right-16 -bottom-24 text-foreground opacity-[0.06]"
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
                    <Logo size={48} />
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
                    <CtaAuthActions />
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

      <SiteFooter />
    </>
  );
}
