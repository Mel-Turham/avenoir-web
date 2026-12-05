"use client";

import {
  Add01Icon,
  Calendar01Icon,
  MoreHorizontalIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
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
import { PriorityIcon } from "@/features/tasks/components/priority-icon";
import { useTaskActions } from "@/features/tasks/hooks/use-task-actions";
import type { TaskColumn, TaskStatus } from "@/features/tasks/types";
import { selectTaskColumns, useAppStore } from "@/store/app-store";

export function ColumnActions({
  status,
  column,
  count,
  onAdd,
}: {
  status: TaskStatus;
  column?: TaskColumn;
  count: number;
  onAdd: () => void;
}) {
  const { sortStatus } = useTaskActions();
  const taskColumns = useAppStore(selectTaskColumns);
  const label =
    column?.label ?? taskColumns.find((c) => c.id === status)?.label ?? status;

  return (
    <>
      <Button
        variant="ghost"
        size="icon-sm"
        className="text-muted-foreground"
        aria-label={`Ajouter une tâche « ${label} »`}
        onClick={onAdd}
      >
        <HugeiconsIcon icon={Add01Icon} />
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground"
              aria-label={`Options de la colonne « ${label} »`}
            />
          }
        >
          <HugeiconsIcon icon={MoreHorizontalIcon} />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuItem onClick={onAdd}>
            <HugeiconsIcon icon={Add01Icon} />
            Ajouter une tâche
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuLabel>Trier</DropdownMenuLabel>
            <DropdownMenuItem
              disabled={count < 2}
              onClick={() => sortStatus(status, "priority")}
            >
              <PriorityIcon priority="high" />
              Par priorité
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={count < 2}
              onClick={() => sortStatus(status, "due")}
            >
              <HugeiconsIcon icon={Calendar01Icon} />
              Par échéance
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
