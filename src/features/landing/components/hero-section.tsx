"use client";

import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import { useRef } from "react";
import { ThemedImage } from "@/components/themed-image";
import { useMediaQuery } from "@/hooks/use-media-query";
import { HeroTitle } from "@/features/landing/components/hero-title";
import { CtaAuthActions } from "@/features/landing/components/landing-auth-actions";
import { Reveal } from "@/features/landing/components/reveal";

const LaserFlow = dynamic(
  () => import("@/components/laser-flow").then((mod) => mod.LaserFlow),
  { ssr: false },
);

export function HeroSection() {
  const surfaceRef = useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();
  const showBeam = useMediaQuery("(min-width: 768px)");

  return (
    <section className="relative -mt-16 overflow-hidden pt-16">
      <div aria-hidden="true" className="hero-backdrop absolute inset-0" />
      {showBeam && (
        <div aria-hidden="true" className="absolute inset-0">
          <LaserFlow
            surfaceRef={surfaceRef}
            beamPosition={0.7}
            color="#007aff"
            intensity={0.28}
            beamWidth={0.7}
            flare={0.8}
            spread={0.8}
            spill={0.2}
            fog={0}
            dust={0.4}
            streaks={0.4}
            dots={0.3}
            pulse={0.4}
            speed={0.6}
            mouseInteraction={false}
            intro={false}
            theme={resolvedTheme === "light" ? "light" : "dark"}
          />
        </div>
      )}
      <div className="relative mx-auto max-w-[86rem] px-4 sm:px-6">
        <div className="pt-16 sm:pt-24 lg:pt-28">
          <HeroTitle />
        </div>

        <Reveal
          immediate
          delay={0.35}
          className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <p className="max-w-xl text-lg leading-7 text-muted-foreground">
              L’application gratuite qui réunit vos événements, vos tâches et
              votre équipe, synchronisée avec Google Calendar.
            </p>
            <CtaAuthActions />
          </div>
          <a
            href="#nouveautes"
            className="group inline-flex shrink-0 items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <span className="font-medium text-foreground">Nouveau</span>
            Tâches dans le calendrier
            <HugeiconsIcon
              icon={ArrowRight02Icon}
              className="size-4 transition-transform duration-200 ease-apple group-hover:translate-x-0.5"
            />
          </a>
        </Reveal>

        <Reveal
          immediate
          delay={0.45}
          className="mt-14 [mask-image:linear-gradient(to_bottom,black_60%,transparent_98%)] sm:mt-20"
        >
          <div ref={surfaceRef} className="surface-shell rounded-b-none">
            <ThemedImage
              lightSrc="/landing/calendar-light.webp"
              darkSrc="/landing/calendar-dark.webp"
              alt="Le calendrier d’Avenoir en vue semaine"
              width={2880}
              height={2000}
              sizes="(max-width: 1376px) 100vw, 1328px"
              className="h-auto w-full rounded-[calc(var(--radius-3xl)-7px)]"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
