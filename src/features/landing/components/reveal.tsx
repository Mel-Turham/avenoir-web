"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

const EASE_APPLE = [0.23, 1, 0.32, 1] as const;

export function Reveal({
  delay = 0,
  immediate = false,
  className,
  children,
}: {
  delay?: number;
  immediate?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const shown = { opacity: 1, transform: "translateY(0px)" };

  return (
    <motion.div
      initial={{ opacity: 0, transform: "translateY(16px)" }}
      animate={immediate ? shown : undefined}
      whileInView={immediate ? undefined : shown}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, delay, ease: EASE_APPLE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
