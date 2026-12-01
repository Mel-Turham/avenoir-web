"use client";

import { motion } from "motion/react";
import { LANDING_HERO } from "@/features/landing/lib/landing-content";
import { cn } from "@/lib/utils";

const EASE_APPLE = [0.23, 1, 0.32, 1] as const;
const LINES = [
  { words: LANDING_HERO.lines[0], className: "" },
  { words: LANDING_HERO.lines[1], className: "text-muted-foreground" },
];
const LABEL = [
  LANDING_HERO.eyebrow,
  ...LANDING_HERO.lines.map((line) => line.join(" ")),
].join(". ");

export function HeroTitle() {
  let index = 0;

  return (
    <h1
      aria-label={LABEL}
      className="text-[clamp(3rem,7.5vw,7rem)] leading-[1] font-semibold tracking-[-0.04em]"
    >
      <motion.span
        aria-hidden="true"
        initial={{ opacity: 0, transform: "translateY(8px)" }}
        animate={{ opacity: 1, transform: "translateY(0px)" }}
        transition={{ duration: 0.5, ease: EASE_APPLE }}
        className="mb-6 block text-base leading-6 font-medium tracking-normal text-muted-foreground sm:text-lg"
      >
        {LANDING_HERO.eyebrow}
      </motion.span>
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
