"use client";

import { useSortable } from "@dnd-kit/react/sortable";
import { Add01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, motion } from "motion/react";
import { memo, type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import { ColumnActions } from "@/features/tasks/components/column-actions";
import { DropSlot } from "@/features/tasks/components/drop-slot";
import { NewTaskComposer } from "@/features/tasks/components/new-task-composer";
import { StatusIcon } from "@/features/tasks/components/status-icon";
import { TaskCard } from "@/features/tasks/components/task-card";
import type { Placement } from "@/features/tasks/lib/task-dnd";
import { getStatusPill } from "@/features/tasks/lib/task-meta";
import { REVEAL } from "@/features/tasks/lib/task-motion";
import type { Task, TaskColumn, TaskStatus } from "@/features/tasks/types";
import { cn } from "@/lib/utils";
import { selectTaskColumns, useAppStore } from "@/store/app-store";

type BoardColumnProps = {
  status: TaskStatus;
  column?: TaskColumn;
  index: number;
  tasks: Task[];
  activeId: string | null;
  activeTask: Task | null;
  slotIndex: number;
  settledId: string | null;
  emptyLabel: string;
  onEdit: (task: Task) => void;
};

/**
 * Index de l'emplacement fantôme dans une colonne (-1 si aucun). Calculé par
 * le board pour que seules les colonnes dont l'emplacement change se re-rendent
 * pendant le drag (`BoardColumn` est mémoïsé).
 */
export function slotIndexFor(
  status: TaskStatus,
  tasks: Task[],
  activeId: string | null,
  placement: Placement | null,
) {
  if (!activeId) return -1;
  const originIndex = tasks.findIndex((task) => task.id === activeId);
  const others = tasks.length - (originIndex >= 0 ? 1 : 0);
  if (placement?.status === status) return Math.min(placement.index, others);
  return originIndex >= 0 && placement === null ? originIndex : -1;
}

export const BoardColumn = memo(function BoardColumn({
  status,
  column,
  index,
  tasks,
  activeId,
  activeTask,
  slotIndex,
  settledId,
  emptyLabel,
  onEdit,
}: BoardColumnProps) {
  const taskColumns = useAppStore(selectTaskColumns);
  const col = column ?? taskColumns.find((c) => c.id === status);
  const label = col?.label ?? status;
  const {
    ref: sortableRef,
    handleRef,
    isDragSource,
  } = useSortable({
    id: status,
    index,
    type: "column",
  });
  const [composing, setComposing] = useState(false);

  const nodes: ReactNode[] = [];
  let visibleIndex = 0;
  const slot = activeTask && <DropSlot key="drop-slot" task={activeTask} />;

  tasks.forEach((task, index) => {
    if (task.id === activeId) {
      nodes.push(
        <TaskCard
          key={task.id}
          task={task}
          onEdit={onEdit}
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
        onEdit={onEdit}
        animateLayout={task.id !== settledId}
        animateEnter={task.id !== settledId}
        settling={task.id === settledId}
      />,
    );
    visibleIndex += 1;
  });
  if (slotIndex >= visibleIndex && slotIndex >= 0) nodes.push(slot);

  return (
    <section
      ref={sortableRef}
      data-column-status={status}
      aria-label={label}
      className={cn(
        "group/board flex min-h-0 w-[85vw] max-w-[340px] shrink-0 snap-start flex-col gap-2 rounded-2xl border-2 p-2 transition-[background-color,border-color,opacity] sm:w-[320px] md:w-auto md:max-w-none md:min-w-[300px] md:flex-1",
        isDragSource
          ? "border-dashed border-primary/25 bg-primary/[0.06]"
          : "border-transparent bg-board-column",
      )}
    >
      <header
        ref={handleRef}
        className={cn(
          "flex shrink-0 cursor-grab items-center gap-1 px-1 py-0.5 active:cursor-grabbing",
          isDragSource && "opacity-0",
        )}
      >
        <span
          className={cn(
            "flex items-center gap-1.5 rounded-lg px-2 py-1 text-[13px] font-medium",
            getStatusPill(taskColumns, status),
          )}
        >
          <StatusIcon status={status} column={col} className="size-3.5" />
          {label}
        </span>
        <span className="ml-1 text-[13px] text-muted-foreground tabular-nums">
          {tasks.length}
        </span>
        <span data-no-drag className="ml-auto flex items-center gap-0.5">
          <ColumnActions
            status={status}
            column={col}
            count={tasks.length}
            onAdd={() => setComposing(true)}
          />
        </span>
      </header>

      <AnimatePresence initial={false}>
        {composing && (
          <motion.div
            key="composer"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={REVEAL}
            className="-m-0.5 shrink-0 overflow-hidden p-0.5"
          >
            <NewTaskComposer
              status={status}
              onClose={() => setComposing(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        layoutScroll
        data-column-list
        className={cn(
          "-mx-1 flex min-h-0 flex-initial flex-col gap-2 overflow-x-hidden overflow-y-auto overscroll-y-contain px-1 py-0.5 [scrollbar-width:thin]",
          isDragSource && "opacity-0",
        )}
      >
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
      </motion.div>

      {!composing && tasks.length > 0 && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setComposing(true)}
          className={cn(
            "shrink-0 justify-start text-muted-foreground hover:bg-foreground/5",
            isDragSource && "opacity-0",
          )}
        >
          <HugeiconsIcon icon={Add01Icon} className="size-4" />
          Ajouter une tâche
        </Button>
      )}
    </section>
  );
});
