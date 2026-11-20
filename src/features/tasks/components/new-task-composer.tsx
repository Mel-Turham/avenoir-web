"use client";

import { type FormEvent, type KeyboardEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTaskActions } from "@/features/tasks/hooks/use-task-actions";
import type { TaskStatus } from "@/features/tasks/types";
import { newId, selectCategories, useAppStore } from "@/store/app-store";

export function NewTaskComposer({
  status,
  onClose,
}: {
  status: TaskStatus;
  onClose: () => void;
}) {
  const { saveTask } = useTaskActions();
  const categories = useAppStore(selectCategories);
  const [title, setTitle] = useState("");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    saveTask({
      id: newId("task"),
      title: trimmed,
      status,
      priority: "medium",
      categoryId: categories[0]?.id ?? "",
    });
    onClose();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") onClose();
  };

  return (
    <form
      onSubmit={submit}
      className="flex flex-col gap-2 rounded-xl bg-card p-3 shadow-[0_1px_2px_rgb(0_0_0/0.05),0_0_0_1px_rgb(0_0_0/0.05)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.06)]"
    >
      <Input
        autoFocus
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        onKeyDown={onKeyDown}
        placeholder="Titre de la tâche"
        aria-label="Titre de la tâche"
        className="rounded-lg"
      />
      <div className="flex justify-end gap-1">
        <Button type="button" variant="ghost" size="sm" onClick={onClose}>
          Annuler
        </Button>
        <Button type="submit" size="sm" disabled={!title.trim()}>
          Ajouter
        </Button>
      </div>
    </form>
  );
}
