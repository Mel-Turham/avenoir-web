"use client";

import { type FormEvent, useState } from "react";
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
import type { Workspace } from "@/features/workspaces/types";
import type { ColorKey } from "@/lib/colors";
import { newId, useAppStore } from "@/store/app-store";

type WorkspaceDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspace?: Workspace;
};

export function WorkspaceDialog({
  open,
  onOpenChange,
  workspace,
}: WorkspaceDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {open && (
          <WorkspaceForm
            key={workspace?.id ?? "new"}
            workspace={workspace}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function WorkspaceForm({
  workspace,
  onDone,
}: {
  workspace?: Workspace;
  onDone: () => void;
}) {
  const { workspaces, saveWorkspace, deleteWorkspace } = useAppStore();
  const [name, setName] = useState(workspace?.name ?? "");
  const [color, setColor] = useState<ColorKey>(workspace?.color ?? "blue");
  const [error, setError] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) return setError("Le nom est obligatoire.");
    const duplicate = workspaces.some(
      (w) =>
        w.id !== workspace?.id &&
        w.name.toLowerCase() === cleanName.toLowerCase(),
    );
    if (duplicate) return setError("Un espace porte déjà ce nom.");

    saveWorkspace({
      id: workspace?.id ?? newId("ws"),
      name: cleanName,
      color,
      kind: workspace?.kind ?? "team",
    });
    sileo.success({
      title: workspace ? "Espace modifié" : "Espace créé",
      description: cleanName,
    });
    onDone();
  }

  function handleDelete() {
    if (!workspace) return;
    if (!confirmingDelete) return setConfirmingDelete(true);
    deleteWorkspace(workspace.id);
    sileo.success({ title: "Espace supprimé", description: workspace.name });
    onDone();
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-5">
      <DialogHeader>
        <DialogTitle>
          {workspace ? "Paramètres de l’espace" : "Nouvel espace de travail"}
        </DialogTitle>
        <DialogDescription>
          Chaque espace a ses propres événements, tâches, catégories et membres.
        </DialogDescription>
      </DialogHeader>

      <FieldGroup className="gap-4">
        <Field>
          <FieldLabel htmlFor="workspace-name">Nom</FieldLabel>
          <Input
            id="workspace-name"
            autoFocus
            placeholder="Ex. : Agence Nova"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError(null);
            }}
            aria-invalid={error ? true : undefined}
          />
          {error && <FieldError>{error}</FieldError>}
        </Field>

        <Field>
          <FieldLabel>Couleur</FieldLabel>
          <ColorPicker
            name="workspace-color"
            value={color}
            onChange={setColor}
          />
        </Field>
      </FieldGroup>

      <DialogFooter>
        {workspace?.kind === "team" && (
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            className="basis-full sm:mr-auto sm:basis-auto"
          >
            {confirmingDelete ? "Confirmer la suppression" : "Supprimer"}
          </Button>
        )}
        <Button type="button" variant="outline" onClick={onDone}>
          Annuler
        </Button>
        <Button type="submit">
          {workspace ? "Enregistrer" : "Créer l’espace"}
        </Button>
      </DialogFooter>
    </form>
  );
}
