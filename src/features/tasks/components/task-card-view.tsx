"use client";

import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { StatusIcon } from "@/features/tasks/components/status-icon";
import { TaskActionsMenu } from "@/features/tasks/components/task-actions-menu";
import { TaskChips } from "@/features/tasks/components/task-chips";
import { useTaskActions } from "@/features/tasks/hooks/use-task-actions";
import { wasJustDragged } from "@/features/tasks/lib/task-dnd";
import { isTaskCompleted } from "@/features/tasks/lib/task-meta";
import type { Task } from "@/features/tasks/types";
import { cn } from "@/lib/utils";
import {
  selectTaskColumns,
  useAppActions,
  useAppStore,
} from "@/store/app-store";

type TaskCardViewProps = {
  task: Task;
  interactive?: boolean;
  lifted?: boolean;
  invisible?: boolean;
  kanban?: boolean;
  onEdit?: () => void;
  className?: string;
};

export function TaskCardView({
  task,
  interactive = false,
  lifted = false,
  invisible = false,
  kanban = false,
  onEdit,
  className,
}: TaskCardViewProps) {
  const { openDetail } = useAppActions();
  const { updateTask } = useTaskActions();
  const taskColumns = useAppStore(selectTaskColumns);
  const done = isTaskCompleted(task);
  const column = taskColumns.find((c) => c.id === task.status);
  const titleClass = cn(
    "min-w-0 flex-1 text-left text-[15px] leading-snug font-semibold tracking-tight",
    done && "text-muted-foreground line-through decoration-1",
  );

  return (
    <article
      className={cn(
        "group relative rounded-xl bg-board-card p-3.5 transition-shadow duration-150 ease-apple",
        !lifted &&
          "shadow-[0_1px_2px_rgb(0_0_0/0.05),0_0_0_1px_rgb(0_0_0/0.05)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.06)]",
        interactive &&
          "hover:shadow-[0_6px_16px_-4px_rgb(0_0_0/0.1),0_0_0_1px_rgb(0_0_0/0.06)]",
        kanban && "hover:ring-2 hover:ring-primary/35 hover:ring-offset-0",
        invisible && "invisible",
        className,
      )}
    >
      <header className="flex items-start gap-2.5">
        {interactive ? (
          <button
            type="button"
            data-no-drag
            data-no-open
            onClick={() => updateTask(task.id, { completed: !done })}
            aria-label={
              done ? "Marquer comme non terminée" : "Marquer comme terminée"
            }
            title={
              done ? "Marquer comme non terminée" : "Marquer comme terminée"
            }
            className="relative mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full transition-transform focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:scale-90"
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
          <span className="mt-0.5 shrink-0">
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
          <h3 className={titleClass}>{task.title}</h3>
        )}

        {interactive && onEdit && (
          <TaskActionsMenu
            task={task}
            onEdit={onEdit}
            className="-mt-0.5 -mr-1 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 aria-expanded:opacity-100"
          />
        )}
      </header>

      {task.description && !done && (
        <p className="mt-1 line-clamp-2 pl-6.5 text-[13px] text-muted-foreground">
          {task.description}
        </p>
      )}

      <div className="my-3 border-t border-dashed" />

      <div className="flex flex-wrap items-center gap-1.5">
        <TaskChips
          task={task}
          interactive={interactive}
          onEdit={onEdit}
          compact
        />
      </div>
    </article>
  );
}
