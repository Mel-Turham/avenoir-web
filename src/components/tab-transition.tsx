"use client";

import { AnimatePresence, motion } from "motion/react";
import { type ReactNode, useRef } from "react";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export function TabTransition({
  value,
  className,
  children,
}: {
  value: string;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={value}
        ref={ref}
        initial={{ opacity: 0, filter: "blur(4px)" }}
        animate={{ opacity: 1, filter: "blur(0px)" }}
        exit={{ opacity: 0, filter: "blur(4px)" }}
        transition={{
          opacity: { duration: 0.16, ease: EASE_OUT },
          filter: { duration: 0.16, ease: EASE_OUT },
        }}
        onAnimationComplete={() => {
          if (ref.current) ref.current.style.filter = "none";
        }}
        className={className}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
