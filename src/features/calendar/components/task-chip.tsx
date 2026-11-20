"use client";

import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useSettings } from "@/features/settings/hooks/use-settings";
import { useTaskActions } from "@/features/tasks/hooks/use-task-actions";
import { formatTaskTime } from "@/features/tasks/lib/task-calendar";
import { isOverdue } from "@/features/tasks/lib/task-meta";
import type { Task } from "@/features/tasks/types";
import { COLORS } from "@/lib/colors";
import { cn } from "@/lib/utils";
import { useAppActions, useGetCategory } from "@/store/app-store";

export function TaskChip({ task }: { task: Task }) {
  const { openDetail } = useAppActions();
  const { updateTask } = useTaskActions();
  const settings = useSettings();
  const getCategory = useGetCategory();
  const color = COLORS[getCategory(task.categoryId)?.color ?? "gray"];
  const done = task.status === "done";
  const time = formatTaskTime(task, settings.timeFormat);

  return (
    <div
      title={time ? `${task.title} · ${time}` : task.title}
      className={cn(
        "@container flex h-full min-w-0 items-center gap-1.5 rounded-sm border bg-card pl-1 text-xs transition-colors hover:bg-muted",
        done && "opacity-60",
      )}
    >
      <button
        type="button"
        aria-pressed={done}
        aria-label={done ? "Marquer comme à faire" : "Marquer comme terminée"}
        onClick={(e) => {
          e.stopPropagation();
          updateTask(task.id, { status: done ? "todo" : "done" });
        }}
        className={cn(
          "flex size-3.5 shrink-0 items-center justify-center rounded-full border-[1.5px] text-white focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
          done ? cn("border-transparent", color.dot) : color.text,
          !done && "border-current",
        )}
      >
        {done && (
          <HugeiconsIcon
            icon={Tick02Icon}
            strokeWidth={3}
            className="size-2.5"
          />
        )}
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          openDetail({ type: "task", id: task.id });
        }}
        className="flex h-full min-w-0 flex-1 items-center gap-1.5 py-[3px] pr-1.5 text-left focus-visible:outline-none"
      >
        <span className={cn("truncate font-medium", done && "line-through")}>
          {task.title}
        </span>
        {time && (
          <span
            className={cn(
              "ml-auto hidden shrink-0 tabular-nums @[8rem]:inline",
              isOverdue(task)
                ? "text-system-red-text"
                : "text-muted-foreground",
            )}
          >
            {time}
          </span>
        )}
      </button>
    </div>
  );
}
