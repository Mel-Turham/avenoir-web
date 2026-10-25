"use client";

import { StatusIcon } from "@/features/tasks/components/status-icon";
import { TaskActionsMenu } from "@/features/tasks/components/task-actions-menu";
import { TaskChips } from "@/features/tasks/components/task-chips";
import { wasJustDragged } from "@/features/tasks/lib/task-dnd";
import type { Task } from "@/features/tasks/types";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

type TaskCardViewProps = {
  task: Task;
  interactive?: boolean;
  lifted?: boolean;
  invisible?: boolean;
  onEdit?: () => void;
  className?: string;
};

export function TaskCardView({
  task,
  interactive = false,
  lifted = false,
  invisible = false,
  onEdit,
  className,
}: TaskCardViewProps) {
  const { updateTask, openDetail } = useAppStore();
  const done = task.status === "done";
  const titleClass = cn(
    "min-w-0 flex-1 text-left text-[15px] leading-snug font-semibold tracking-tight",
    done && "text-muted-foreground line-through decoration-1",
  );

  return (
    <article
      className={cn(
        "group relative rounded-xl bg-card p-3.5 transition-shadow duration-150 ease-apple",
        !lifted &&
          "shadow-[0_1px_2px_rgb(0_0_0/0.05),0_0_0_1px_rgb(0_0_0/0.05)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.06)]",
        interactive &&
          "hover:shadow-[0_6px_16px_-4px_rgb(0_0_0/0.1),0_0_0_1px_rgb(0_0_0/0.06)]",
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
            onClick={() =>
              updateTask(task.id, { status: done ? "todo" : "done" })
            }
            aria-label={
              done ? "Marquer comme à faire" : "Marquer comme terminée"
            }
            title={done ? "Marquer comme à faire" : "Marquer comme terminée"}
            className="mt-0.5 shrink-0 rounded-full transition-transform focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:scale-90"
          >
            <StatusIcon status={task.status} />
          </button>
        ) : (
          <span className="mt-0.5 shrink-0">
            <StatusIcon status={task.status} />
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
        <TaskChips task={task} interactive={interactive} onEdit={onEdit} />
      </div>
    </article>
  );
}
