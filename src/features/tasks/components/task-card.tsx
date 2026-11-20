"use client";

import { useDraggable } from "@dnd-kit/react";
import { motion } from "motion/react";
import { memo } from "react";
import { TaskCardView } from "@/features/tasks/components/task-card-view";
import {
  TASK_DND_TYPE,
  type TaskDragData,
  wasJustDragged,
} from "@/features/tasks/lib/task-dnd";
import { CARD_SPRING } from "@/features/tasks/lib/task-motion";
import type { Task } from "@/features/tasks/types";
import { cn } from "@/lib/utils";
import { useAppActions } from "@/store/app-store";

type TaskCardProps = {
  task: Task;
  onEdit: (task: Task) => void;
  collapsed?: "first" | "rest";
  animateLayout?: boolean;
  animateEnter?: boolean;
  settling?: boolean;
};

export const TaskCard = memo(function TaskCard({
  task,
  onEdit,
  collapsed,
  animateLayout = true,
  animateEnter = true,
  settling = false,
}: TaskCardProps) {
  const { openDetail } = useAppActions();
  const { ref } = useDraggable<TaskDragData>({
    id: task.id,
    type: TASK_DND_TYPE,
    data: { task },
  });

  const initial = settling
    ? false
    : animateEnter
      ? { opacity: 0, scale: 0.96 }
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
      className={cn(
        collapsed && "relative h-0",
        collapsed === "first" && "-mb-2",
        collapsed === "rest" && "-mt-2",
      )}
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
          "cursor-grab touch-pan rounded-xl outline-none active:cursor-grabbing",
          collapsed && "invisible absolute inset-x-0 top-0",
        )}
      >
        <TaskCardView
          task={task}
          interactive
          kanban
          onEdit={() => onEdit(task)}
        />
      </div>
    </motion.div>
  );
});
