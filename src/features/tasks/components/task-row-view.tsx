"use client";

import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { CategoryDot } from "@/features/categories/components/category-dot";
import { StatusIcon } from "@/features/tasks/components/status-icon";
import { TaskActionsMenu } from "@/features/tasks/components/task-actions-menu";
import {
  AssigneeChip,
  DueChip,
  PriorityChip,
  TaskChips,
} from "@/features/tasks/components/task-chips";
import { useTaskActions } from "@/features/tasks/hooks/use-task-actions";
import { wasJustDragged } from "@/features/tasks/lib/task-dnd";
import { isTaskCompleted, taskKey } from "@/features/tasks/lib/task-meta";
import type { Task } from "@/features/tasks/types";
import { cn } from "@/lib/utils";
import {
  selectTaskColumns,
  useAppActions,
  useAppStore,
  useGetCategory,
} from "@/store/app-store";

export const ROW_GRID =
  "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 md:grid-cols-[minmax(0,1fr)_92px_140px_150px_64px_28px]";

type TaskRowViewProps = {
  task: Task;
  interactive?: boolean;
  lifted?: boolean;
  invisible?: boolean;
  onEdit?: () => void;
  className?: string;
};

export function TaskRowView({
  task,
  interactive = false,
  lifted = false,
  invisible = false,
  onEdit,
  className,
}: TaskRowViewProps) {
  const { openDetail } = useAppActions();
  const { updateTask } = useTaskActions();
  const getCategory = useGetCategory();
  const taskColumns = useAppStore(selectTaskColumns);
  const category = getCategory(task.categoryId);
  const column = taskColumns.find((c) => c.id === task.status);
  const done = isTaskCompleted(task);
  const titleClass = cn(
    "min-w-0 truncate text-left text-sm font-medium",
    done && "text-muted-foreground line-through decoration-1",
  );

  return (
    <div
      className={cn(
        ROW_GRID,
        "group relative min-h-12 px-3 py-1.5 transition-colors duration-150 ease-apple",
        lifted ? "rounded-xl bg-card" : "bg-transparent",
        interactive && "hover:bg-muted/60",
        invisible && "invisible",
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        {interactive ? (
          <button
            type="button"
            data-no-drag
            data-no-open
            onClick={() => updateTask(task.id, { completed: !done })}
            aria-label={
              done ? "Marquer comme non terminée" : "Marquer comme terminée"
            }
            className="relative flex size-4 shrink-0 items-center justify-center rounded-full transition-transform focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:scale-90"
          >
            {done ? (
              <span className="flex size-4 items-center justify-center rounded-full bg-system-green text-white">
                <HugeiconsIcon
                  icon={Tick02Icon}
                  className="size-2.5"
                  strokeWidth={3}
                />
              </span>
            ) : (
              <>
                <span className="transition-opacity group-hover:opacity-0 group-focus-within:opacity-0">
                  <StatusIcon status={task.status} column={column} />
                </span>
                <span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full border-2 border-muted-foreground/40 bg-background opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
                />
              </>
            )}
          </button>
        ) : (
          <span className="shrink-0">
            {done ? (
              <span className="flex size-4 items-center justify-center rounded-full bg-system-green text-white">
                <HugeiconsIcon
                  icon={Tick02Icon}
                  className="size-2.5"
                  strokeWidth={3}
                />
              </span>
            ) : (
              <StatusIcon status={task.status} column={column} />
            )}
          </span>
        )}
        <span className="hidden w-16 shrink-0 font-mono text-xs text-muted-foreground tabular-nums sm:block">
          {taskKey(task, category?.name)}
        </span>
        {interactive ? (
          <button
            type="button"
            data-no-open
            onClick={() => {
              if (wasJustDragged()) return;
              openDetail({ type: "task", id: task.id });
            }}
            className={cn(titleClass, "hover:text-primary")}
          >
            {task.title}
          </button>
        ) : (
          <span className={titleClass}>{task.title}</span>
        )}
      </div>

      <div className="hidden min-w-0 md:flex">
        <PriorityChip task={task} interactive={interactive} variant="badge" />
      </div>
      <div className="hidden min-w-0 items-center gap-2 text-sm md:flex">
        {category && (
          <>
            <CategoryDot color={category.color} />
            <span className="truncate">{category.name}</span>
          </>
        )}
      </div>
      <div className="hidden min-w-0 md:flex">
        <DueChip
          task={task}
          interactive={interactive}
          onEdit={onEdit}
          variant="plain"
        />
      </div>
      <div className="hidden min-w-0 justify-end md:flex">
        <AssigneeChip task={task} interactive={interactive} variant="avatar" />
      </div>

      {interactive && onEdit ? (
        <TaskActionsMenu
          task={task}
          onEdit={onEdit}
          className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 aria-expanded:opacity-100"
        />
      ) : (
        <span className="size-6" />
      )}

      <div className="col-span-full flex flex-wrap items-center gap-1.5 pt-1.5 pl-8 md:hidden">
        <TaskChips task={task} interactive={interactive} onEdit={onEdit} />
      </div>
    </div>
  );
}
