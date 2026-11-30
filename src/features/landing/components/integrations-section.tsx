"use client";

import { useInView } from "motion/react";
import { type ReactNode, useRef } from "react";
import { Logo } from "@/components/brand/logo";
import { ThemedImage } from "@/components/themed-image";
import { Badge } from "@/components/ui/badge";
import { Apple } from "@/components/ui/svgs/apple";
import { AppleDark } from "@/components/ui/svgs/appleDark";
import { GoogleCalendar } from "@/components/ui/svgs/googleCalendar";
import { MicrosoftOutlook } from "@/components/ui/svgs/microsoftOutlook";
import { Reveal } from "@/features/landing/components/reveal";

const STAGE_HEIGHT = 368;
const ROW_CENTER = 56;
const LINK_WIDTH = 160;
const OUT_WIDTH = 64;
const MIDDLE = STAGE_HEIGHT / 2;

const logoClass = "size-7";

const INTEGRATIONS: {
  label: string;
  detail: string;
  available: boolean;
  y: number;
  logo: ReactNode;
}[] = [
  {
    label: "Google Calendar",
    detail: "Vos agendas Google",
    available: true,
    y: ROW_CENTER,
    logo: <GoogleCalendar className={logoClass} />,
  },
  {
    label: "Microsoft Outlook",
    detail: "Vos agendas Outlook",
    available: false,
    y: MIDDLE,
    logo: <MicrosoftOutlook className={logoClass} />,
  },
  {
    label: "Apple Calendar",
    detail: "Vos événements iCloud",
    available: false,
    y: STAGE_HEIGHT - ROW_CENTER,
    logo: (
      <>
        <Apple className={`${logoClass} dark:hidden`} />
        <AppleDark className={`hidden dark:block ${logoClass}`} />
      </>
    ),
  },
];

const BENEFITS = [
  {
    title: "Un seul agenda",
    description: "Vos rendez-vous externes rejoignent votre semaine Avenoir.",
  },
  {
    title: "À côté de vos tâches",
    description: "Événements et tâches se lisent dans la même grille.",
  },
  {
    title: "Votre équipe au courant",
    description: "La disponibilité de chacun suit son calendrier.",
  },
];

function FlowLine({ d, delay }: { d: string; delay: number }) {
  return (
    <>
      <path d={d} className="stroke-foreground/15" />
      <path
        d={d}
        pathLength={1}
        strokeLinecap="round"
        strokeWidth={1.5}
        className="link-flow stroke-primary"
        style={{ animationDelay: `${delay}s` }}
      />
    </>
  );
}

function Stage() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);

  return (
    <div
      ref={ref}
      data-active={inView}
      className="fig relative isolate flex items-center p-4 sm:p-6 lg:justify-center xl:justify-start xl:pr-0"
    >
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 -z-10 w-full bg-[radial-gradient(currentColor_1px,transparent_1px)] bg-size-[16px_16px] text-foreground/25 mask-r-from-20% mask-r-to-100% lg:w-1/2"
      />

      <ul className="grid w-full gap-3 lg:w-80 lg:shrink-0 lg:gap-4">
        {INTEGRATIONS.map(({ label, detail, available, logo }) => (
          <li
            key={label}
            className="flex h-20 items-center gap-3 rounded-xl border bg-background px-4 transition-colors hover:bg-muted lg:h-28"
          >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-lg border bg-card">
              {logo}
            </span>
            <span className="grid min-w-0 flex-1 gap-0.5">
              <span className="truncate text-sm font-semibold">{label}</span>
              <span className="truncate text-xs text-muted-foreground">
                {detail}
              </span>
            </span>
            {available ? (
              <Badge>Disponible</Badge>
            ) : (
              <Badge variant="secondary" className="text-muted-foreground">
                Bientôt
              </Badge>
            )}
          </li>
        ))}
      </ul>

      <svg
        width={LINK_WIDTH}
        height={STAGE_HEIGHT}
        viewBox={`0 0 ${LINK_WIDTH} ${STAGE_HEIGHT}`}
        fill="none"
        aria-hidden="true"
        className="hidden shrink-0 lg:block"
      >
        {INTEGRATIONS.map(({ label, y }, index) => (
          <FlowLine
            key={label}
            d={`M0 ${y}C${LINK_WIDTH / 2} ${y} ${LINK_WIDTH / 2} ${MIDDLE} ${LINK_WIDTH} ${MIDDLE}`}
            delay={index * -1.8}
          />
        ))}
      </svg>

      <div className="hidden size-24 shrink-0 items-center justify-center rounded-3xl border bg-background shadow-float lg:flex">
        <Logo size={52} variant="mark" />
      </div>

      <svg
        width={OUT_WIDTH}
        height={STAGE_HEIGHT}
        viewBox={`0 0 ${OUT_WIDTH} ${STAGE_HEIGHT}`}
        fill="none"
        aria-hidden="true"
        className="hidden shrink-0 xl:block"
      >
        <FlowLine d={`M0 ${MIDDLE}H${OUT_WIDTH}`} delay={-0.9} />
      </svg>

      <div
        aria-hidden="true"
        className="relative -my-6 hidden min-w-0 flex-1 self-stretch overflow-hidden mask-l-from-92% mask-r-from-60% mask-b-from-40% xl:block"
      >
        <ThemedImage
          lightSrc="/landing/calendar-light.webp"
          darkSrc="/landing/calendar-dark.webp"
          alt=""
          width={2880}
          height={2000}
          sizes="900px"
          className="absolute top-8 left-0 h-auto w-[900px] max-w-none rounded-xl border"
        />
      </div>
    </div>
  );
}

export function IntegrationsSection() {
  return (
    <section id="integrations" className="scroll-mt-16 border-t py-20 lg:py-28">
      <div className="mx-auto max-w-[86rem] px-4 sm:px-6">
        <Reveal className="grid gap-6 lg:grid-cols-2">
          <h2 className="text-4xl leading-[1.05] font-semibold tracking-[-0.035em] sm:text-5xl lg:whitespace-nowrap">
            Intégrations et calendriers
          </h2>
          <p className="max-w-xl text-xl leading-8 text-foreground/80 sm:text-2xl sm:leading-9">
            Connectez Google Calendar pour tout retrouver dans une seule vue
            de votre semaine. Outlook et Apple Calendar arrivent bientôt.
          </p>
        </Reveal>

        <Reveal delay={0.08} className="surface-shell mt-14">
          <div className="surface-card overflow-hidden">
            <Stage />
          </div>
        </Reveal>

        <div className="mt-10 grid gap-8 sm:grid-cols-3 sm:gap-0">
          {BENEFITS.map((benefit) => (
            <div
              key={benefit.title}
              className="sm:border-l sm:px-8 sm:first:border-l-0 sm:first:pl-0"
            >
              <h3 className="text-base font-semibold">{benefit.title}</h3>
              <p className="mt-2 max-w-sm text-base leading-6 text-muted-foreground">
                {benefit.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
