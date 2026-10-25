"use client";

import { motion } from "motion/react";
import { TaskCardView } from "@/features/tasks/components/task-card-view";
import { TaskRowView } from "@/features/tasks/components/task-row-view";
import { CARD_SPRING } from "@/features/tasks/lib/task-motion";
import type { Task } from "@/features/tasks/types";

export function DropSlot({
  task,
  variant = "card",
}: {
  task: Task;
  variant?: "card" | "row";
}) {
  return (
    <motion.div
      aria-hidden="true"
      data-drop-slot
      layout="position"
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ layout: CARD_SPRING, default: CARD_SPRING }}
      className="rounded-xl border border-dashed border-foreground/15 bg-foreground/4"
    >
      {variant === "row" ? (
        <TaskRowView task={task} invisible />
      ) : (
        <TaskCardView task={task} invisible />
      )}
    </motion.div>
  );
}
