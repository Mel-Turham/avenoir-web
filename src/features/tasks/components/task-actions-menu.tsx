"use client";

import {
  ArrowRight02Icon,
  Delete02Icon,
  MoreHorizontalIcon,
  PencilEdit01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { StatusIcon } from "@/features/tasks/components/status-icon";
import { useCanDeleteTask } from "@/features/tasks/hooks/use-can-delete-task";
import { useTaskActions } from "@/features/tasks/hooks/use-task-actions";
import type { Task } from "@/features/tasks/types";
import { cn } from "@/lib/utils";
import { selectTaskColumns, useAppStore } from "@/store/app-store";

export function TaskActionsMenu({
  task,
  onEdit,
  className,
}: {
  task: Task;
  onEdit: () => void;
  className?: string;
}) {
  const { saveTask, deleteTask } = useTaskActions();
  const taskColumns = useAppStore(selectTaskColumns);
  const canDelete = useCanDeleteTask()(task);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            data-no-drag
            data-no-open
            variant="ghost"
            size="icon-xs"
            className={cn("text-muted-foreground", className)}
            aria-label="Actions"
          />
        }
      >
        <HugeiconsIcon icon={MoreHorizontalIcon} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={onEdit}>
          <HugeiconsIcon icon={PencilEdit01Icon} />
          Modifier
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>Déplacer vers</DropdownMenuLabel>
          {taskColumns
            .filter((c) => c.id !== task.status)
            .map((c) => (
              <DropdownMenuItem
                key={c.id}
                onClick={() => saveTask({ ...task, status: c.id })}
              >
                <StatusIcon status={c.id} column={c} className="size-3.5" />
                {c.label}
              </DropdownMenuItem>
            ))}
        </DropdownMenuGroup>
        {canDelete && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={() => {
                deleteTask(task.id);
                sileo.show({
                  title: "Tâche supprimée",
                  description: task.title,
                });
              }}
            >
              <HugeiconsIcon icon={Delete02Icon} />
              Supprimer
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
