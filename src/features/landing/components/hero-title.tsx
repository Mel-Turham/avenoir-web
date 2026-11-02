"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";

const EASE_APPLE = [0.23, 1, 0.32, 1] as const;
const LINES = [
  { words: ["Moins", "de", "bruit."], className: "" },
  { words: ["Plus", "d’avance."], className: "text-muted-foreground" },
];

export function HeroTitle() {
  let index = 0;

  return (
    <h1
      aria-label="Moins de bruit. Plus d’avance."
      className="text-[clamp(3rem,7.5vw,7rem)] leading-[1] font-semibold tracking-[-0.04em]"
    >
      {LINES.map((line) => (
        <span key={line.words[0]} className={cn("block", line.className)}>
          {line.words.map((word) => {
            const delay = index++ * 0.07;
            return (
              <motion.span
                key={word}
                aria-hidden="true"
                initial={{
                  opacity: 0,
                  filter: "blur(8px)",
                  transform: "translateY(14px)",
                }}
                animate={{
                  opacity: 1,
                  filter: "blur(0px)",
                  transform: "translateY(0px)",
                }}
                transition={{ duration: 0.6, delay, ease: EASE_APPLE }}
                className="mr-[0.22em] inline-block last:mr-0"
              >
                {word}
              </motion.span>
            );
          })}
        </span>
      ))}
    </h1>
  );
}
