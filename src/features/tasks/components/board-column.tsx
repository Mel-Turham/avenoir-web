"use client";

import { Add01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, motion } from "motion/react";
import { type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import { ColumnActions } from "@/features/tasks/components/column-actions";
import { DropSlot } from "@/features/tasks/components/drop-slot";
import { NewTaskComposer } from "@/features/tasks/components/new-task-composer";
import { StatusIcon } from "@/features/tasks/components/status-icon";
import { TaskCard } from "@/features/tasks/components/task-card";
import type { Placement } from "@/features/tasks/lib/task-dnd";
import { STATUS_PILL } from "@/features/tasks/lib/task-meta";
import { REVEAL } from "@/features/tasks/lib/task-motion";
import {
  TASK_STATUS_LABELS,
  type Task,
  type TaskStatus,
} from "@/features/tasks/types";
import { cn } from "@/lib/utils";

type BoardColumnProps = {
  status: TaskStatus;
  tasks: Task[];
  activeId: string | null;
  activeTask: Task | null;
  placement: Placement | null;
  settledId: string | null;
  emptyLabel: string;
  onEdit: (task: Task) => void;
};

export function BoardColumn({
  status,
  tasks,
  activeId,
  activeTask,
  placement,
  settledId,
  emptyLabel,
  onEdit,
}: BoardColumnProps) {
  const [composing, setComposing] = useState(false);

  const originIndex = tasks.findIndex((task) => task.id === activeId);
  const others = tasks.length - (originIndex >= 0 ? 1 : 0);
  const slotIndex =
    placement?.status === status
      ? Math.min(placement.index, others)
      : originIndex >= 0 && placement === null
        ? originIndex
        : -1;

  const nodes: ReactNode[] = [];
  let visibleIndex = 0;
  const slot = activeTask && <DropSlot key="drop-slot" task={activeTask} />;

  tasks.forEach((task, index) => {
    if (task.id === activeId) {
      nodes.push(
        <TaskCard
          key={task.id}
          task={task}
          onEdit={() => onEdit(task)}
          collapsed={index === 0 ? "first" : "rest"}
          animateLayout={false}
        />,
      );
      return;
    }
    if (visibleIndex === slotIndex) nodes.push(slot);
    nodes.push(
      <TaskCard
        key={task.id}
        task={task}
        onEdit={() => onEdit(task)}
        animateLayout={task.id !== settledId}
        animateEnter={task.id !== settledId}
      />,
    );
    visibleIndex += 1;
  });
  if (slotIndex >= visibleIndex && slotIndex >= 0) nodes.push(slot);

  return (
    <section
      data-column-status={status}
      aria-label={TASK_STATUS_LABELS[status]}
      className="flex w-[85vw] max-w-[340px] shrink-0 snap-start flex-col gap-2 rounded-2xl bg-muted/70 p-2 sm:w-[320px] md:w-auto md:max-w-none md:min-w-[300px] md:flex-1"
    >
      <header className="flex items-center gap-1 px-1 py-0.5">
        <span
          className={cn(
            "flex items-center gap-1.5 rounded-lg px-2 py-1 text-[13px] font-medium",
            STATUS_PILL[status],
          )}
        >
          <StatusIcon status={status} className="size-3.5" />
          {TASK_STATUS_LABELS[status]}
        </span>
        <span className="ml-1 text-[13px] text-muted-foreground tabular-nums">
          {tasks.length}
        </span>
        <ColumnActions
          status={status}
          count={tasks.length}
          onAdd={() => setComposing(true)}
        />
      </header>

      <AnimatePresence initial={false}>
        {composing && (
          <motion.div
            key="composer"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={REVEAL}
            className="-m-0.5 overflow-hidden p-0.5"
          >
            <NewTaskComposer
              status={status}
              onClose={() => setComposing(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col gap-2">
        <AnimatePresence initial={false}>{nodes}</AnimatePresence>
        {tasks.length === 0 && slotIndex < 0 && !composing && (
          <button
            type="button"
            onClick={() => setComposing(true)}
            className="flex flex-col items-center gap-1 rounded-xl border border-dashed border-foreground/15 px-3 py-8 text-center text-sm text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground"
          >
            <HugeiconsIcon icon={Add01Icon} className="size-4" />
            {emptyLabel}
          </button>
        )}
      </div>

      {!composing && tasks.length > 0 && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setComposing(true)}
          className="justify-start text-muted-foreground hover:bg-foreground/5"
        >
          <HugeiconsIcon icon={Add01Icon} className="size-4" />
          Ajouter une tâche
        </Button>
      )}

      <div className="min-h-2 flex-1" />
    </section>
  );
}
