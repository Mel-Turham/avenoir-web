import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/features/landing/components/reveal";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Page introuvable",
  description: "Cette page n’existe pas ou a été déplacée.",
  robots: { index: false, follow: true },
};

const CONTOUR_SCALES = [1, 0.86, 0.72, 0.58, 0.45, 0.32, 0.2];

function Contours({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 600 600"
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute size-[75vw] max-w-176 sm:size-[46vw]",
        className,
      )}
    >
      {CONTOUR_SCALES.map((scale) => (
        <path
          key={scale}
          d="M0 40C60 70 90 150 140 190S230 250 270 320 360 400 420 450 520 520 570 600L0 600Z"
          transform={`translate(0 600) scale(${scale}) translate(0 -600)`}
          vectorEffect="non-scaling-stroke"
          className="fill-foreground/2.5 stroke-foreground/[0.07]"
        />
      ))}
    </svg>
  );
}

export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <main className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-16 text-center">
        <Contours className="bottom-0 left-0" />
        <Contours className="top-0 right-0 rotate-180" />
        <Reveal immediate className="relative">
          <h1 className="text-[clamp(7rem,26vw,20rem)] leading-[0.9] font-semibold tracking-tighter tabular-nums">
            404
          </h1>
          <p className="mt-6 text-xl font-medium tracking-[-0.01em] text-balance sm:text-3xl">
            La page que vous cherchez n’existe pas
          </p>
          <Button
            render={<Link href="/" />}
            nativeButton={false}
            className="mt-8"
          >
            Retour à l’accueil
          </Button>
        </Reveal>
      </main>
    </div>
  );
}
