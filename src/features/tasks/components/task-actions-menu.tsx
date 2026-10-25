"use client";

import {
  ArrowRight02Icon,
  Delete02Icon,
  MoreHorizontalIcon,
  PencilEdit01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { toast } from "sonner";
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
import { STATUS_ORDER } from "@/features/tasks/lib/task-meta";
import { TASK_STATUS_LABELS, type Task } from "@/features/tasks/types";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

export function TaskActionsMenu({
  task,
  onEdit,
  className,
}: {
  task: Task;
  onEdit: () => void;
  className?: string;
}) {
  const { saveTask, deleteTask } = useAppStore();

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
          {STATUS_ORDER.filter((s) => s !== task.status).map((s) => (
            <DropdownMenuItem
              key={s}
              onClick={() => saveTask({ ...task, status: s })}
            >
              <HugeiconsIcon icon={ArrowRight02Icon} />
              {TASK_STATUS_LABELS[s]}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onClick={() => {
            deleteTask(task.id);
            toast("Tâche supprimée", { description: task.title });
          }}
        >
          <HugeiconsIcon icon={Delete02Icon} />
          Supprimer
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
