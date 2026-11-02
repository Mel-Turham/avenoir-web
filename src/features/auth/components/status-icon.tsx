"use client";

import { Mail01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

const EASE_APPLE = [0.23, 1, 0.32, 1] as const;

export type AuthStatus = "success" | "mail";

export function AuthStatusIcon({ status }: { status: AuthStatus }) {
  return (
    <motion.span
      aria-hidden="true"
      initial={{ opacity: 0, transform: "scale(0.92)" }}
      animate={{ opacity: 1, transform: "scale(1)" }}
      transition={{ duration: 0.28, ease: EASE_APPLE }}
      className={cn(
        "mx-auto flex size-14 items-center justify-center rounded-full",
        status === "success"
          ? "bg-system-green/14 text-system-green-text"
          : "bg-primary/10 text-primary",
      )}
    >
      {status === "success" ? (
        // biome-ignore lint/a11y/noSvgWithoutTitle: icône décorative, le parent est aria-hidden
        <svg viewBox="0 0 24 24" fill="none" className="size-7">
          <motion.path
            d="M5 12.5 10 17.5 19 7.5"
            stroke="currentColor"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.3, delay: 0.12, ease: EASE_APPLE }}
          />
        </svg>
      ) : (
        <HugeiconsIcon icon={Mail01Icon} className="size-7" />
      )}
    </motion.span>
  );
}
