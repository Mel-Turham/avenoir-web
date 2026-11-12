"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { CARD_SPRING } from "@/features/tasks/lib/task-motion";
import { cn } from "@/lib/utils";

export const LIFTED_CARD_ATTRIBUTE = "data-lifted-card";

export const REST_SHADOW =
  "0 1px 2px rgb(0 0 0 / 0.05), 0 0 0 1px rgb(0 0 0 / 0.05), 0 0 0 0 rgb(0 0 0 / 0)";
const LIFT_SHADOW =
  "0 22px 44px -10px rgb(0 0 0 / 0.32), 0 10px 20px -8px rgb(0 0 0 / 0.16), 0 0 0 1px rgb(0 0 0 / 0.1)";

/**
 * Carte « soulevée » affichée dans l'overlay. Le retour à plat à l'atterrissage
 * est animé impérativement par `use-task-drag` (via `LIFTED_CARD_ATTRIBUTE`) :
 * passer par un état React re-rendait tout le board au moment du lâcher.
 */
export function LiftedCard({
  scale = 1.03,
  rotate = 2,
  className = "bg-card",
  children,
}: {
  scale?: number;
  rotate?: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <motion.div
      {...{ [LIFTED_CARD_ATTRIBUTE]: "" }}
      initial={{ scale: 1, rotate: 0, boxShadow: REST_SHADOW }}
      animate={{ scale, rotate, boxShadow: LIFT_SHADOW }}
      transition={CARD_SPRING}
      className={cn("rounded-xl", className)}
    >
      {children}
    </motion.div>
  );
}
