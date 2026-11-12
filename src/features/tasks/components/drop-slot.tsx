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
      transition={{ layout: CARD_SPRING }}
      className="pointer-events-none opacity-40 transition-opacity duration-150 starting:opacity-0"
    >
      {variant === "row" ? (
        <div className="outline-none">
          <TaskRowView task={task} interactive />
        </div>
      ) : (
        <div className="rounded-xl outline-none">
          <TaskCardView task={task} interactive kanban />
        </div>
      )}
    </motion.div>
  );
}
