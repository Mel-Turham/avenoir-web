"use client";

import { type CSSProperties, type FormEvent, useState } from "react";
import { sileo } from "sileo";
import { ColorPicker } from "@/components/color-picker";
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
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  TASK_COLUMN_ICON_OPTIONS,
  TaskColumnIconPreview,
} from "@/features/tasks/components/status-icon";
import { useTaskActions } from "@/features/tasks/hooks/use-task-actions";
import type { TaskColumnIconKey } from "@/features/tasks/types";
import type { ColorKey } from "@/lib/colors";
import { selectTaskColumns, useAppStore } from "@/store/app-store";

type TaskColumnDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

export function TaskColumnDialog({
  open,
  onOpenChange,
}: TaskColumnDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {open && <TaskColumnForm onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}

function TaskColumnForm({ onDone }: { onDone: () => void }) {
  const { saveTaskColumn } = useTaskActions();
  const taskColumns = useAppStore(selectTaskColumns);
  const [label, setLabel] = useState("");
  const [color, setColor] = useState<ColorKey>("blue");
  const [icon, setIcon] = useState<TaskColumnIconKey>("bookmark");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanLabel = label.trim();
    if (!cleanLabel) return setError("Le nom est obligatoire.");
    const duplicate = taskColumns.some(
      (c) => c.label.toLowerCase() === cleanLabel.toLowerCase(),
    );
    if (duplicate) return setError("Un board porte déjà ce nom.");

    const base = slugify(cleanLabel) || "board";
    let id = base;
    let n = 2;
    while (taskColumns.some((c) => c.id === id)) {
      id = `${base}_${n++}`;
    }

    saveTaskColumn({ id, label: cleanLabel, color, icon });
    sileo.success({ title: "Board créé", description: cleanLabel });
    onDone();
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-5">
      <DialogHeader>
        <DialogTitle>Nouveau board</DialogTitle>
        <DialogDescription>
          Ajoutez une colonne au tableau des tâches avec une icône et une
          couleur.
        </DialogDescription>
      </DialogHeader>

      <FieldGroup className="gap-4">
        <Field>
          <FieldLabel htmlFor="board-name">Nom</FieldLabel>
          <Input
            id="board-name"
            autoFocus
            placeholder="Ex. : En revue"
            value={label}
            onChange={(e) => {
              setLabel(e.target.value);
              setError(null);
            }}
            aria-invalid={error ? true : undefined}
          />
          {error && <FieldError>{error}</FieldError>}
        </Field>

        <Field>
          <FieldLabel>Icône</FieldLabel>
          <ToggleGroup
            value={[icon]}
            onValueChange={(value) => {
              const next = (Array.isArray(value) ? value[0] : value) as
                | TaskColumnIconKey
                | undefined;
              if (next) setIcon(next);
            }}
            variant="outline"
            spacing={2}
            className="flex flex-wrap"
          >
            {TASK_COLUMN_ICON_OPTIONS.map((option) => (
              <ToggleGroupItem
                key={option.value}
                value={option.value}
                aria-label={option.label}
                title={option.label}
                style={
                  {
                    "--tw-ring-color": `var(--system-${color})`,
                  } as CSSProperties
                }
                className="h-9 w-9 px-0 data-[state=on]:bg-transparent data-[state=on]:ring-2 aria-pressed:bg-transparent aria-pressed:ring-2 data-pressed:bg-transparent data-pressed:ring-2"
              >
                <TaskColumnIconPreview icon={option.value} color={color} />
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </Field>

        <Field>
          <FieldLabel>Couleur</FieldLabel>
          <ColorPicker name="board-color" value={color} onChange={setColor} />
        </Field>
      </FieldGroup>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          Annuler
        </Button>
        <Button type="submit">Créer le board</Button>
      </DialogFooter>
    </form>
  );
}
