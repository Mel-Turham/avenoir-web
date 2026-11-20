"use client";

import { useDraggable } from "@dnd-kit/react";
import { motion } from "motion/react";
import { TaskRowView } from "@/features/tasks/components/task-row-view";
import {
  TASK_DND_TYPE,
  type TaskDragData,
  wasJustDragged,
} from "@/features/tasks/lib/task-dnd";
import { CARD_SPRING } from "@/features/tasks/lib/task-motion";
import type { Task } from "@/features/tasks/types";
import { cn } from "@/lib/utils";
import { useAppActions } from "@/store/app-store";

type TaskRowProps = {
  task: Task;
  onEdit: () => void;
  collapsed?: boolean;
  animateLayout?: boolean;
  animateEnter?: boolean;
  settling?: boolean;
};

export function TaskRow({
  task,
  onEdit,
  collapsed = false,
  animateLayout = true,
  animateEnter = true,
  settling = false,
}: TaskRowProps) {
  const { openDetail } = useAppActions();
  const { ref } = useDraggable<TaskDragData>({
    id: task.id,
    type: TASK_DND_TYPE,
    data: { task },
  });

  const initial = settling
    ? false
    : animateEnter
      ? { opacity: 0, scale: 0.98 }
      : false;

  return (
    <motion.div
      layout={animateLayout ? "position" : false}
      initial={initial}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        layout: CARD_SPRING,
        default: CARD_SPRING,
        opacity: { duration: settling ? 0.18 : 0.15 },
      }}
      className={cn(collapsed && "relative h-0")}
    >
      {/* biome-ignore lint/a11y/noStaticElementInteractions lint/a11y/useKeyWithClickEvents: clic souris de confort, le titre reste le bouton accessible au clavier */}
      <div
        ref={ref}
        data-task-card={task.id}
        onClick={(event) => {
          const target = event.target as HTMLElement;
          if (!event.currentTarget.contains(target)) return;
          if (target.closest("[data-no-open]") || wasJustDragged()) return;
          openDetail({ type: "task", id: task.id });
        }}
        className={cn(
          "cursor-grab touch-pan outline-none active:cursor-grabbing",
          collapsed && "invisible absolute inset-x-0 top-0",
        )}
      >
        <TaskRowView task={task} interactive onEdit={onEdit} />
      </div>
    </motion.div>
  );
}
