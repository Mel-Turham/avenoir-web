"use client";

import {
  Calendar03Icon,
  Delete02Icon,
  Flag02Icon,
  PencilEdit01Icon,
  Tag01Icon,
  UserCircleIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";
import { sileo } from "sileo";
import {
  DetailBody,
  DetailFooter,
  DetailRow,
  DetailRows,
  DetailSection,
} from "@/components/detail-parts";
import { Button } from "@/components/ui/button";
import {
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { CategoryDot } from "@/features/categories/components/category-dot";
import { useSettings } from "@/features/settings/hooks/use-settings";
import { PriorityIcon } from "@/features/tasks/components/priority-icon";
import { StatusIcon } from "@/features/tasks/components/status-icon";
import { TaskDialog } from "@/features/tasks/components/task-dialog";
import { useCanDeleteTask } from "@/features/tasks/hooks/use-can-delete-task";
import { useTaskActions } from "@/features/tasks/hooks/use-task-actions";
import { formatTaskTime } from "@/features/tasks/lib/task-calendar";
import {
  dueLabel,
  getStatusPill,
  isTaskCompleted,
  PRIORITY_META,
} from "@/features/tasks/lib/task-meta";
import { MemberAvatar } from "@/features/team/components/member-avatar";
import { capitalize, fmt } from "@/lib/date";
import { cn } from "@/lib/utils";
import {
  selectTaskColumns,
  selectTasks,
  useAppActions,
  useAppStore,
  useGetCategory,
  useGetMember,
} from "@/store/app-store";

export function TaskDetails({ id }: { id: string }) {
  const { openDetail } = useAppActions();
  const { saveTask, deleteTask } = useTaskActions();
  const settings = useSettings();
  const tasks = useAppStore(selectTasks);
  const taskColumns = useAppStore(selectTaskColumns);
  const getCategory = useGetCategory();
  const getMember = useGetMember();
  const canDeleteTask = useCanDeleteTask();
  const [editing, setEditing] = useState(false);
  const task = tasks.find((t) => t.id === id);
  if (!task) return null;

  const category = getCategory(task.categoryId);
  const assignee = task.assigneeId ? getMember(task.assigneeId) : undefined;
  const due = dueLabel(task);
  const time = formatTaskTime(task, settings.timeFormat);
  const priority = PRIORITY_META[task.priority];
  const column = taskColumns.find((c) => c.id === task.status);
  const completed = isTaskCompleted(task);

  return (
    <>
      <DrawerHeader className="gap-3 px-6 pt-6 pb-5 md:gap-3">
        <span
          className={cn(
            "flex w-fit items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium",
            getStatusPill(taskColumns, task.status),
          )}
        >
          <StatusIcon
            status={task.status}
            column={column}
            className="size-3.5"
          />
          {column?.label ?? task.status}
        </span>
        <DrawerTitle
          className={cn(
            "pr-10 text-xl leading-snug font-semibold tracking-tight",
            completed && "text-muted-foreground line-through decoration-1",
          )}
        >
          {task.title}
        </DrawerTitle>
        <DrawerDescription>
          {due ? `Échéance : ${due.label}` : "Sans échéance"}
          {category && ` · ${category.name}`}
        </DrawerDescription>
      </DrawerHeader>

      <DetailBody>
        <DetailSection title="Statut">
          <div className="flex gap-1 overflow-x-auto rounded-xl bg-muted p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {taskColumns.map((c) => {
              const active = task.status === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => saveTask({ ...task, status: c.id })}
                  className={cn(
                    "flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-[13px] font-medium transition-[background-color,color,box-shadow] duration-200 ease-apple",
                    active
                      ? "bg-background text-foreground shadow-[0_1px_3px_rgb(0_0_0/0.1)]"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <StatusIcon status={c.id} column={c} className="size-3.5" />
                  {c.label}
                </button>
              );
            })}
          </div>
        </DetailSection>

        <DetailRows>
          <DetailRow icon={UserCircleIcon} label="Assignée à">
            {assignee ? (
              <button
                type="button"
                onClick={() => openDetail({ type: "member", id: assignee.id })}
                className="-my-1 flex items-center gap-2 rounded-md py-1 pr-1.5 transition-colors hover:text-primary"
              >
                <MemberAvatar member={assignee} size="sm" />
                {assignee.name}
              </button>
            ) : (
              <span className="text-muted-foreground">Non assignée</span>
            )}
          </DetailRow>
          <DetailRow icon={Calendar03Icon} label="Échéance">
            {task.dueDate ? (
              <span className="flex items-center gap-2">
                {capitalize(fmt(task.dueDate, "EEEE d MMMM"))}
                {time && ` · ${time}`}
                {due?.overdue && (
                  <span className="rounded-full bg-system-red/12 px-2 py-0.5 text-xs font-medium text-system-red-text">
                    En retard
                  </span>
                )}
              </span>
            ) : (
              <span className="text-muted-foreground">Aucune</span>
            )}
          </DetailRow>
          <DetailRow icon={Flag02Icon} label="Priorité">
            <span className="flex items-center gap-2">
              <PriorityIcon priority={task.priority} />
              {priority.label}
            </span>
          </DetailRow>
          <DetailRow icon={Tag01Icon} label="Catégorie">
            {category ? (
              <span className="flex items-center gap-2">
                <CategoryDot color={category.color} />
                {category.name}
              </span>
            ) : (
              <span className="text-muted-foreground">Sans catégorie</span>
            )}
          </DetailRow>
        </DetailRows>

        <DetailSection title="Description">
          {task.description ? (
            <p className="text-sm leading-relaxed whitespace-pre-line">
              {task.description}
            </p>
          ) : (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="rounded-xl border border-dashed px-3.5 py-3 text-left text-sm text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground"
            >
              Ajouter une description…
            </button>
          )}
        </DetailSection>
      </DetailBody>

      <DetailFooter>
        {canDeleteTask(task) && (
          <Button
            variant="ghost"
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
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
          </Button>
        )}
        <Button className="ml-auto" onClick={() => setEditing(true)}>
          <HugeiconsIcon icon={PencilEdit01Icon} />
          Modifier
        </Button>
      </DetailFooter>

      <TaskDialog open={editing} task={task} onOpenChange={setEditing} />
    </>
  );
}
