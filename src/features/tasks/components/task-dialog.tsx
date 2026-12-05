"use client";

import { type FormEvent, useState } from "react";
import { sileo } from "sileo";
import { DatePicker } from "@/components/date-picker";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CategoryDot } from "@/features/categories/components/category-dot";
import { StatusIcon } from "@/features/tasks/components/status-icon";
import { useTaskActions } from "@/features/tasks/hooks/use-task-actions";
import {
  TASK_PRIORITY_LABELS,
  type Task,
  type TaskPriority,
  type TaskStatus,
} from "@/features/tasks/types";
import { MemberAvatar } from "@/features/team/components/member-avatar";
import {
  newId,
  selectCategories,
  selectTaskColumns,
  useAppStore,
  useMembers,
} from "@/store/app-store";

type TaskDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task?: Task;
  defaultStatus?: TaskStatus;
  defaultDueDate?: Date;
};

export function TaskDialog({
  open,
  onOpenChange,
  task,
  defaultStatus,
  defaultDueDate,
}: TaskDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {open && (
          <TaskForm
            key={task?.id ?? "new"}
            task={task}
            defaultStatus={defaultStatus}
            defaultDueDate={defaultDueDate}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

const UNASSIGNED = "none";

function TaskForm({
  task,
  defaultStatus,
  defaultDueDate,
  onDone,
}: {
  task?: Task;
  defaultStatus?: TaskStatus;
  defaultDueDate?: Date;
  onDone: () => void;
}) {
  const { saveTask } = useTaskActions();
  const categories = useAppStore(selectCategories);
  const members = useMembers();
  const taskColumns = useAppStore(selectTaskColumns);
  const initialStatus =
    task?.status ?? defaultStatus ?? taskColumns[0]?.id ?? "todo";
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [status, setStatus] = useState<TaskStatus>(initialStatus);
  const [priority, setPriority] = useState<TaskPriority>(
    task?.priority ?? "medium",
  );
  const [dueDate, setDueDate] = useState<Date | undefined>(
    task ? task.dueDate : defaultDueDate,
  );
  const [dueTime, setDueTime] = useState(task?.dueTime ?? "");
  const [categoryId, setCategoryId] = useState(
    task?.categoryId ?? categories[0]?.id ?? "",
  );
  const [assigneeId, setAssigneeId] = useState(task?.assigneeId ?? UNASSIGNED);
  const [error, setError] = useState<string | null>(null);

  const categoryItems = Object.fromEntries(
    categories.map((c) => [c.id, c.name]),
  );
  const memberItems = {
    [UNASSIGNED]: "Non assignée",
    ...Object.fromEntries(members.map((m) => [m.id, m.name])),
  };

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return setError("Le titre est obligatoire.");

    saveTask({
      id: task?.id ?? newId("task"),
      title: cleanTitle,
      description: description.trim() || undefined,
      status,
      priority,
      dueDate,
      dueTime: dueDate && dueTime ? dueTime : undefined,
      categoryId,
      assigneeId: assigneeId === UNASSIGNED ? undefined : assigneeId,
    });
    sileo.success({
      title: task ? "Tâche modifiée" : "Tâche créée",
      description: cleanTitle,
    });
    onDone();
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-5">
      <DialogHeader>
        <DialogTitle>
          {task ? "Modifier la tâche" : "Nouvelle tâche"}
        </DialogTitle>
        <DialogDescription>
          {task
            ? "Modifiez les informations puis enregistrez."
            : "Ajoutez une tâche à suivre."}
        </DialogDescription>
      </DialogHeader>

      <FieldGroup className="gap-4">
        <Field>
          <FieldLabel htmlFor="task-title">Titre</FieldLabel>
          <Input
            id="task-title"
            autoFocus
            placeholder="Ex. : Préparer la démo"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setError(null);
            }}
            aria-invalid={error ? true : undefined}
          />
          {error && <FieldError>{error}</FieldError>}
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field>
            <FieldLabel>Statut</FieldLabel>
            <Select
              items={Object.fromEntries(
                taskColumns.map((c) => [c.id, c.label]),
              )}
              value={status}
              onValueChange={(v) => v && setStatus(v)}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {taskColumns.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    <StatusIcon status={c.id} column={c} className="size-3.5" />
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel>Priorité</FieldLabel>
            <Select
              items={TASK_PRIORITY_LABELS}
              value={priority}
              onValueChange={(v) => v && setPriority(v)}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(TASK_PRIORITY_LABELS) as TaskPriority[]).map(
                  (p) => (
                    <SelectItem key={p} value={p}>
                      {TASK_PRIORITY_LABELS[p]}
                    </SelectItem>
                  ),
                )}
              </SelectContent>
            </Select>
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field>
            <FieldLabel>Échéance</FieldLabel>
            <DatePicker
              value={dueDate}
              onChange={setDueDate}
              placeholder="Aucune"
              clearable
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="task-time">Heure</FieldLabel>
            <Input
              id="task-time"
              type="time"
              value={dueDate ? dueTime : ""}
              disabled={!dueDate}
              onChange={(e) => setDueTime(e.target.value)}
              className="h-9 border-transparent px-3"
            />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field>
            <FieldLabel>Catégorie</FieldLabel>
            <Select
              items={categoryItems}
              value={categoryId}
              onValueChange={(v) => v && setCategoryId(v)}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    <CategoryDot color={c.color} />
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel>Assignée à</FieldLabel>
            <Select
              items={memberItems}
              value={assigneeId}
              onValueChange={(v) => v && setAssigneeId(v)}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={UNASSIGNED}>Non assignée</SelectItem>
                {members.map((m) => (
                  <SelectItem key={m.id} value={m.id}>
                    <MemberAvatar member={m} size="sm" />
                    {m.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>

        <Field>
          <FieldLabel htmlFor="task-description">Description</FieldLabel>
          <Textarea
            id="task-description"
            rows={3}
            placeholder="Détails, liens…"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </Field>
      </FieldGroup>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          Annuler
        </Button>
        <Button type="submit">{task ? "Enregistrer" : "Créer la tâche"}</Button>
      </DialogFooter>
    </form>
  );
}
