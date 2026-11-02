"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  PASSWORD_LEVELS,
  type PasswordLevel,
} from "@/features/auth/lib/password-strength";
import { cn } from "@/lib/utils";

const EASE_APPLE = [0.23, 1, 0.32, 1] as const;

const LEVELS: Record<
  PasswordLevel,
  { label: string; bar: string; text: string }
> = {
  weak: {
    label: "Faible",
    bar: "bg-system-red",
    text: "text-system-red-text",
  },
  medium: {
    label: "Moyen",
    bar: "bg-system-orange",
    text: "text-system-orange-text",
  },
  strong: {
    label: "Fort",
    bar: "bg-system-green",
    text: "text-system-green-text",
  },
};

export function PasswordStrengthMeter({
  level,
}: {
  level: PasswordLevel | null;
}) {
  const filled = level ? PASSWORD_LEVELS.indexOf(level) + 1 : 0;

  return (
    <div className="flex h-4 items-center gap-3">
      <div aria-hidden="true" className="flex flex-1 gap-1">
        {PASSWORD_LEVELS.map((segment, index) => (
          <span
            key={segment}
            className="h-1 flex-1 overflow-hidden rounded-full bg-foreground/10"
          >
            <motion.span
              initial={{ transform: "scaleX(0)" }}
              animate={{
                transform: index < filled ? "scaleX(1)" : "scaleX(0)",
              }}
              transition={{
                duration: 0.24,
                ease: EASE_APPLE,
                delay: index < filled ? index * 0.04 : 0,
              }}
              className={cn(
                "block h-full origin-left rounded-full transition-colors duration-200",
                level && LEVELS[level].bar,
              )}
            />
          </span>
        ))}
      </div>
      <span
        aria-live="polite"
        className="relative w-10 text-right text-xs font-medium"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {level && (
            <motion.span
              key={level}
              initial={{ opacity: 0, transform: "translateY(4px)" }}
              animate={{ opacity: 1, transform: "translateY(0px)" }}
              exit={{ opacity: 0, transform: "translateY(-4px)" }}
              transition={{ duration: 0.16, ease: EASE_APPLE }}
              className={cn("block", LEVELS[level].text)}
            >
              {LEVELS[level].label}
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </div>
  );
}
