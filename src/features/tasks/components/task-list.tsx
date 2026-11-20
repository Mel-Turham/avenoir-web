"use client";

import { DragDropProvider, DragOverlay } from "@dnd-kit/react";
import { Add01Icon, ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, motion } from "motion/react";
import { type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import { ColumnActions } from "@/features/tasks/components/column-actions";
import { DropSlot } from "@/features/tasks/components/drop-slot";
import { LiftedCard } from "@/features/tasks/components/lifted-card";
import { NewTaskComposer } from "@/features/tasks/components/new-task-composer";
import { StatusIcon } from "@/features/tasks/components/status-icon";
import { TaskRow } from "@/features/tasks/components/task-row";
import {
  ROW_GRID,
  TaskRowView,
} from "@/features/tasks/components/task-row-view";
import type { Placement } from "@/features/tasks/lib/task-dnd";
import { getStatusBar } from "@/features/tasks/lib/task-meta";
import { REVEAL } from "@/features/tasks/lib/task-motion";
import { useTaskDrag } from "@/features/tasks/lib/use-task-drag";
import type { Task, TaskColumn, TaskStatus } from "@/features/tasks/types";
import { DRAG_OVERLAY_CLASS, DRAG_SENSORS } from "@/lib/dnd";
import { cn } from "@/lib/utils";
import { selectTaskColumns, selectTasks, useAppStore } from "@/store/app-store";

type TaskListProps = {
  byStatus: (status: TaskStatus) => Task[];
  emptyLabel: string;
  onEdit: (task: Task) => void;
};

export function TaskList({ byStatus, emptyLabel, onEdit }: TaskListProps) {
  const tasks = useAppStore(selectTasks);
  const taskColumns = useAppStore(selectTaskColumns);
  const drag = useTaskDrag();

  return (
    <DragDropProvider sensors={DRAG_SENSORS} {...drag.dragProps}>
      <div className="flex flex-col gap-6 p-4 md:px-6">
        {taskColumns.map((column) => (
          <TaskListSection
            key={column.id}
            status={column.id}
            column={column}
            tasks={byStatus(column.id)}
            activeId={drag.activeId}
            activeTask={drag.activeTask}
            placement={drag.placement}
            settledId={drag.settledId}
            emptyLabel={emptyLabel}
            onEdit={onEdit}
          />
        ))}
      </div>

      <DragOverlay
        dropAnimation={drag.dropAnimation}
        className={DRAG_OVERLAY_CLASS}
      >
        {(source) => {
          const task = tasks.find((item) => item.id === String(source.id));
          return task ? (
            <LiftedCard scale={1.015} rotate={0}>
              <TaskRowView task={task} lifted />
            </LiftedCard>
          ) : null;
        }}
      </DragOverlay>
    </DragDropProvider>
  );
}

type TaskListSectionProps = {
  status: TaskStatus;
  column?: TaskColumn;
  tasks: Task[];
  activeId: string | null;
  activeTask: Task | null;
  placement: Placement | null;
  settledId: string | null;
  emptyLabel: string;
  onEdit: (task: Task) => void;
};

function TaskListSection({
  status,
  column,
  tasks,
  activeId,
  activeTask,
  placement,
  settledId,
  emptyLabel,
  onEdit,
}: TaskListSectionProps) {
  const taskColumns = useAppStore(selectTaskColumns);
  const col = column ?? taskColumns.find((c) => c.id === status);
  const label = col?.label ?? status;
  const [open, setOpen] = useState(true);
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
  const slot = activeTask && (
    <DropSlot key="drop-slot" task={activeTask} variant="row" />
  );

  tasks.forEach((task) => {
    if (task.id === activeId) {
      nodes.push(
        <TaskRow
          key={task.id}
          task={task}
          onEdit={() => onEdit(task)}
          collapsed
          animateLayout={false}
        />,
      );
      return;
    }
    if (visibleIndex === slotIndex) nodes.push(slot);
    nodes.push(
      <TaskRow
        key={task.id}
        task={task}
        onEdit={() => onEdit(task)}
        animateLayout={task.id !== settledId}
        animateEnter={task.id !== settledId}
        settling={task.id === settledId}
      />,
    );
    visibleIndex += 1;
  });
  if (slotIndex >= visibleIndex && slotIndex >= 0) nodes.push(slot);

  const openComposer = () => {
    setOpen(true);
    setComposing(true);
  };

  return (
    <section
      data-column-status={status}
      aria-label={label}
      className="overflow-hidden rounded-2xl border bg-card shadow-xs"
    >
      <header
        className={cn(
          "flex items-center gap-1 py-1.5 pr-2 pl-1.5",
          open && "border-b",
          getStatusBar(taskColumns, status),
        )}
      >
        <button
          type="button"
          aria-expanded={open}
          aria-label={open ? "Replier la section" : "Déplier la section"}
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-2 rounded-lg px-1.5 py-1 text-sm font-medium transition-colors hover:bg-foreground/5"
        >
          <HugeiconsIcon
            icon={ArrowDown01Icon}
            className={cn(
              "size-3.5 text-muted-foreground transition-transform duration-200 ease-apple",
              !open && "-rotate-90",
            )}
          />
          <StatusIcon status={status} column={col} />
          {label}
          <span className="flex h-5 min-w-5 items-center justify-center rounded-md border bg-background px-1 text-xs text-muted-foreground tabular-nums">
            {tasks.length}
          </span>
        </button>
        <ColumnActions
          status={status}
          column={col}
          count={tasks.length}
          onAdd={openComposer}
        />
      </header>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={REVEAL}
            className="overflow-hidden"
          >
            <div>
              <div
                className={cn(
                  ROW_GRID,
                  "hidden border-b px-3 py-2.5 text-xs font-medium text-muted-foreground md:grid",
                )}
              >
                <span className="pl-8 sm:pl-[6.75rem]">Nom</span>
                <span>Priorité</span>
                <span>Catégorie</span>
                <span>Échéance</span>
                <span className="text-right">Assignée</span>
                <span />
              </div>

              <AnimatePresence initial={false}>
                {composing && (
                  <motion.div
                    key="composer"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={REVEAL}
                    className="overflow-hidden"
                  >
                    <div className="border-b px-2 py-2">
                      <NewTaskComposer
                        status={status}
                        onClose={() => setComposing(false)}
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="divide-y divide-border/70">
                <AnimatePresence initial={false}>{nodes}</AnimatePresence>
              </div>

              {tasks.length === 0 && slotIndex < 0 && (
                <p className="py-4 pl-11 text-sm text-muted-foreground">
                  {emptyLabel}
                </p>
              )}

              {!composing && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={openComposer}
                  className="justify-start text-muted-foreground hover:bg-foreground/5"
                >
                  <HugeiconsIcon icon={Add01Icon} className="size-4" />
                  Ajouter une tâche
                </Button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
