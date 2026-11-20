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
import { ApiError } from "@/core/api/api-error";
import { useCreateWorkspace } from "@/features/workspaces/hooks/use-workspace-mutations";
import {
  isWorkspaceNameTaken,
  WORKSPACE_NAME_MAX,
} from "@/features/workspaces/lib/workspace-name";
import type { ColorKey } from "@/lib/colors";
import { useAppStore } from "@/store/app-store";

export function WorkspaceDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {open && <CreateWorkspaceForm onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}

function CreateWorkspaceForm({ onDone }: { onDone: () => void }) {
  const workspaces = useAppStore((s) => s.workspaces);
  const createWorkspace = useCreateWorkspace();
  const [name, setName] = useState("");
  const [color, setColor] = useState<ColorKey>("blue");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) return setError("Le nom est obligatoire.");
    if (isWorkspaceNameTaken(workspaces, cleanName)) {
      return setError("Un espace porte déjà ce nom.");
    }
    createWorkspace.mutate(
      { name: cleanName, color },
      {
        onSuccess: (workspace) => {
          sileo.success({ title: "Espace créé", description: workspace.name });
          onDone();
        },
        onError: (failure) => {
          const apiError = ApiError.from(failure);
          if (apiError.status === 409 || apiError.status === 422) {
            setError(apiError.errors[0]?.message ?? apiError.message);
            return;
          }
          sileo.error({
            title: "Création impossible",
            description: apiError.message,
          });
        },
      },
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-5">
      <DialogHeader>
        <DialogTitle>Nouvel espace de travail</DialogTitle>
        <DialogDescription>
          Chaque espace a ses propres événements, tâches, catégories et membres.
          Vous pourrez ajouter une image dans les paramètres de l’espace.
        </DialogDescription>
      </DialogHeader>

      <FieldGroup className="gap-4">
        <Field>
          <FieldLabel htmlFor="workspace-name">Nom</FieldLabel>
          <Input
            id="workspace-name"
            maxLength={WORKSPACE_NAME_MAX}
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
        <Button type="button" variant="outline" onClick={onDone}>
          Annuler
        </Button>
        <Button
          type="submit"
          loading={createWorkspace.isPending}
          className="sm:min-w-32"
        >
          Créer l’espace
        </Button>
      </DialogFooter>
    </form>
  );
}
