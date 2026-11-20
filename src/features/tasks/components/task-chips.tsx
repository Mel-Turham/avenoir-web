"use client";

import {
  Calendar01Icon,
  Cancel01Icon,
  UserCircleIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { addDays, startOfDay } from "date-fns";
import type { ReactNode } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CategoryDot } from "@/features/categories/components/category-dot";
import { PriorityIcon } from "@/features/tasks/components/priority-icon";
import { useTaskActions } from "@/features/tasks/hooks/use-task-actions";
import {
  dueLabel,
  PRIORITY_BADGE,
  PRIORITY_LIST,
} from "@/features/tasks/lib/task-meta";
import {
  TASK_PRIORITY_LABELS,
  type Task,
  type TaskPriority,
} from "@/features/tasks/types";
import { MemberAvatar } from "@/features/team/components/member-avatar";
import { cn } from "@/lib/utils";
import { useGetCategory, useGetMember, useMembers } from "@/store/app-store";

const CHIP =
  "flex h-7 max-w-full min-w-0 items-center gap-1.5 rounded-full bg-background px-2.5 text-[13px] text-muted-foreground shadow-[0_0_0_1px_var(--border)] outline-none transition-[color,background-color,box-shadow] duration-150 ease-apple";

const CHIP_COMPACT = "h-5 gap-1 px-1.5 text-[11px] [&>svg]:size-3";

const CHIP_INTERACTIVE =
  "cursor-pointer hover:bg-muted/60 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-expanded:bg-muted aria-expanded:text-foreground";

function Chip({
  label,
  interactive,
  compact = false,
  className,
  children,
}: {
  label: string;
  interactive: boolean;
  compact?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const base = cn(CHIP, compact && CHIP_COMPACT);

  if (!interactive) {
    return <span className={cn(base, className)}>{children}</span>;
  }

  return (
    <DropdownMenuTrigger
      data-no-drag
      data-no-open
      aria-label={label}
      className={cn(base, CHIP_INTERACTIVE, className)}
    >
      {children}
    </DropdownMenuTrigger>
  );
}

function ChipMenu({
  interactive,
  trigger,
  children,
}: {
  interactive: boolean;
  trigger: ReactNode;
  children: ReactNode;
}) {
  if (!interactive) return trigger;

  return (
    <DropdownMenu>
      {trigger}
      {children}
    </DropdownMenu>
  );
}

type ChipProps = {
  task: Task;
  interactive: boolean;
  compact?: boolean;
  onEdit?: () => void;
};

const PLAIN = "bg-transparent shadow-none";

export function PriorityChip({
  task,
  interactive,
  compact,
  variant = "chip",
}: ChipProps & { variant?: "chip" | "badge" }) {
  const { updateTask } = useTaskActions();
  const label = TASK_PRIORITY_LABELS[task.priority];
  const badge = variant === "badge";

  return (
    <ChipMenu
      interactive={interactive}
      trigger={
        <Chip
          label={`Priorité : ${label}`}
          interactive={interactive}
          compact={compact}
          className={cn(
            badge &&
              cn(
                "h-6 rounded-md px-2 text-xs font-medium shadow-none hover:opacity-90 hover:text-white aria-expanded:text-white",
                PRIORITY_BADGE[task.priority],
              ),
          )}
        >
          <PriorityIcon
            priority={task.priority}
            className={cn("size-3.5", badge && "text-white")}
          />
          {label}
        </Chip>
      }
    >
      <DropdownMenuContent className="w-44">
        <DropdownMenuRadioGroup
          value={task.priority}
          onValueChange={(value) =>
            updateTask(task.id, { priority: value as TaskPriority })
          }
        >
          {PRIORITY_LIST.map((priority) => (
            <DropdownMenuRadioItem key={priority} value={priority}>
              <PriorityIcon priority={priority} />
              {TASK_PRIORITY_LABELS[priority]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </ChipMenu>
  );
}

const UNASSIGNED = "none";

export function AssigneeChip({
  task,
  interactive,
  compact,
  variant = "chip",
}: ChipProps & { variant?: "chip" | "avatar" }) {
  const { updateTask } = useTaskActions();
  const members = useMembers();
  const getMember = useGetMember();
  const avatarOnly = variant === "avatar";
  const assignee = task.assigneeId ? getMember(task.assigneeId) : undefined;

  return (
    <ChipMenu
      interactive={interactive}
      trigger={
        <Chip
          label={`Assignée à : ${assignee?.name ?? "personne"}`}
          interactive={interactive}
          compact={compact}
          className={cn(
            assignee && (compact ? "pl-[3px]" : "pl-1"),
            avatarOnly && cn(PLAIN, "px-1"),
          )}
        >
          {assignee ? (
            <>
              <MemberAvatar
                  member={assignee}
                  size={compact ? "xs" : "sm"}
                  className={compact ? "size-3.5" : undefined}
                />
              {!avatarOnly && (
                <span className="truncate">{assignee.name.split(" ")[0]}</span>
              )}
            </>
          ) : (
            <>
              <HugeiconsIcon icon={UserCircleIcon} className="size-3.5" />
              Assigner
            </>
          )}
        </Chip>
      }
    >
      <DropdownMenuContent className="w-52">
        <DropdownMenuRadioGroup
          value={task.assigneeId ?? UNASSIGNED}
          onValueChange={(value) =>
            updateTask(task.id, {
              assigneeId: value === UNASSIGNED ? undefined : value,
            })
          }
        >
          {members.map((member) => (
            <DropdownMenuRadioItem key={member.id} value={member.id}>
              <MemberAvatar member={member} size="sm" />
              {member.name}
            </DropdownMenuRadioItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuRadioItem value={UNASSIGNED}>
            <HugeiconsIcon icon={UserCircleIcon} />
            Non assignée
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </ChipMenu>
  );
}

const QUICK_DATES = [
  { label: "Aujourd'hui", days: 0 },
  { label: "Demain", days: 1 },
  { label: "Dans une semaine", days: 7 },
];

export function DueChip({
  task,
  interactive,
  compact,
  onEdit,
  variant = "chip",
}: ChipProps & { variant?: "chip" | "plain" }) {
  const { updateTask } = useTaskActions();
  const due = dueLabel(task);
  const plain = variant === "plain";

  return (
    <ChipMenu
      interactive={interactive}
      trigger={
        <Chip
          label={due ? `Échéance : ${due.label}` : "Définir une échéance"}
          interactive={interactive}
          compact={compact}
          className={cn(
            plain && cn(PLAIN, "px-1.5", due && "text-foreground"),
            due?.overdue &&
              "text-system-red-text hover:text-system-red-text aria-expanded:text-system-red-text",
          )}
        >
          {(!plain || !due) && (
            <HugeiconsIcon icon={Calendar01Icon} className="size-3.5" />
          )}
          <span className="truncate">
            {due ? due.label : plain ? "Ajouter une date" : "Échéance"}
          </span>
        </Chip>
      }
    >
      <DropdownMenuContent className="w-48">
        {QUICK_DATES.map((item) => (
          <DropdownMenuItem
            key={item.label}
            onClick={() =>
              updateTask(task.id, {
                dueDate: addDays(startOfDay(new Date()), item.days),
              })
            }
          >
            <HugeiconsIcon icon={Calendar01Icon} />
            {item.label}
          </DropdownMenuItem>
        ))}
        {onEdit && (
          <DropdownMenuItem onClick={onEdit}>
            <HugeiconsIcon icon={Calendar01Icon} />
            Choisir une date…
          </DropdownMenuItem>
        )}
        {task.dueDate && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() =>
                updateTask(task.id, { dueDate: undefined, dueTime: undefined })
              }
            >
              <HugeiconsIcon icon={Cancel01Icon} />
              Retirer l'échéance
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </ChipMenu>
  );
}

function CategoryChip({ task, compact }: { task: Task; compact?: boolean }) {
  const getCategory = useGetCategory();
  const category = getCategory(task.categoryId);
  if (!category) return null;

  return (
    <span
      className={cn(
        CHIP,
        compact && CHIP_COMPACT,
        "bg-transparent shadow-none",
      )}
    >
      <CategoryDot color={category.color} />
      <span className="truncate">{category.name}</span>
    </span>
  );
}

export function TaskChips({ task, interactive, compact, onEdit }: ChipProps) {
  return (
    <>
      <PriorityChip task={task} interactive={interactive} compact={compact} />
      <AssigneeChip task={task} interactive={interactive} compact={compact} />
      <DueChip
        task={task}
        interactive={interactive}
        compact={compact}
        onEdit={onEdit}
      />
      <CategoryChip task={task} compact={compact} />
    </>
  );
}
