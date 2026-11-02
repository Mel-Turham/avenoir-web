"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";

const EASE_APPLE = [0.23, 1, 0.32, 1] as const;

const ENTRIES = [
  {
    title: "Tâches dans le calendrier",
    description:
      "Vos tâches datées s’affichent dans la grille. Cochez-les ou déplacez-les directement.",
    date: "OCT. 2026",
  },
  {
    title: "Espaces de travail",
    description:
      "Un espace personnel et d’autres par contexte, chacun avec ses propres données.",
    date: "OCT. 2026",
  },
  {
    title: "Nouveau thème sombre",
    description:
      "Une palette repensée, plus de hiérarchie et des couleurs d’événements plus lisibles.",
    date: "OCT. 2026",
  },
  {
    title: "Tableau et liste",
    description:
      "Suivez vos tâches en colonnes ou en liste, avec filtres et glisser-déposer.",
    date: "OCT. 2026",
  },
];

export function ChangelogTimeline() {
  return (
    <ol className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
      {ENTRIES.map((entry, index) => (
        <li key={entry.title} className="lg:pr-8">
          <div className="flex items-center gap-3">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted">
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  index === 0 ? "bg-primary" : "bg-muted-foreground",
                )}
              />
            </span>
            <motion.span
              initial={{ transform: "scaleX(0)" }}
              whileInView={{ transform: "scaleX(1)" }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{
                duration: 0.7,
                delay: index * 0.1,
                ease: EASE_APPLE,
              }}
              className="hidden h-px flex-1 origin-left bg-border lg:block"
            />
          </div>
          <h3 className="mt-8 text-base font-semibold">{entry.title}</h3>
          <p className="mt-2 max-w-xs text-sm leading-6 text-muted-foreground">
            {entry.description}
          </p>
          <p className="mt-5 font-mono text-xs text-muted-foreground">
            {entry.date}
          </p>
        </li>
      ))}
    </ol>
  );
}
