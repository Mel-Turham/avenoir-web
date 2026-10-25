"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { CARD_SPRING } from "@/features/tasks/lib/task-motion";

const REST_SHADOW =
  "0 1px 2px rgb(0 0 0 / 0.05), 0 0 0 1px rgb(0 0 0 / 0.05), 0 0 0 0 rgb(0 0 0 / 0)";
const LIFT_SHADOW =
  "0 22px 44px -10px rgb(0 0 0 / 0.32), 0 10px 20px -8px rgb(0 0 0 / 0.16), 0 0 0 1px rgb(0 0 0 / 0.1)";

export function LiftedCard({
  dropping,
  scale = 1.03,
  rotate = 2,
  children,
}: {
  dropping: boolean;
  scale?: number;
  rotate?: number;
  children: ReactNode;
}) {
  return (
    <motion.div
      initial={{ scale: 1, rotate: 0, boxShadow: REST_SHADOW }}
      animate={
        dropping
          ? { scale: 1, rotate: 0, boxShadow: REST_SHADOW }
          : { scale, rotate, boxShadow: LIFT_SHADOW }
      }
      transition={CARD_SPRING}
      className="rounded-xl bg-card"
    >
      {children}
    </motion.div>
  );
}
