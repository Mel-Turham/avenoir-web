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
import { Textarea } from "@/components/ui/textarea";
import type { Category } from "@/features/categories/types";
import type { ColorKey } from "@/lib/colors";
import { newId, useAppStore } from "@/store/app-store";

type CategoryDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category?: Category;
};

export function CategoryDialog({
  open,
  onOpenChange,
  category,
}: CategoryDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {open && (
          <CategoryForm
            key={category?.id ?? "new"}
            category={category}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function CategoryForm({
  category,
  onDone,
}: {
  category?: Category;
  onDone: () => void;
}) {
  const { categories, saveCategory } = useAppStore();
  const [name, setName] = useState(category?.name ?? "");
  const [description, setDescription] = useState(category?.description ?? "");
  const [color, setColor] = useState<ColorKey>(category?.color ?? "blue");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) return setError("Le nom est obligatoire.");
    const duplicate = categories.some(
      (c) =>
        c.id !== category?.id &&
        c.name.toLowerCase() === cleanName.toLowerCase(),
    );
    if (duplicate) return setError("Une catégorie porte déjà ce nom.");

    saveCategory({
      id: category?.id ?? newId("cat"),
      name: cleanName,
      description: description.trim() || undefined,
      color,
    });
    sileo.success({
      title: category ? "Catégorie modifiée" : "Catégorie créée",
      description: cleanName,
    });
    onDone();
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-5">
      <DialogHeader>
        <DialogTitle>
          {category ? "Modifier la catégorie" : "Nouvelle catégorie"}
        </DialogTitle>
        <DialogDescription>
          Les catégories colorent vos événements et vos tâches.
        </DialogDescription>
      </DialogHeader>

      <FieldGroup className="gap-4">
        <Field>
          <FieldLabel htmlFor="category-name">Nom</FieldLabel>
          <Input
            id="category-name"
            autoFocus
            placeholder="Ex. : Formation"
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
            name="category-color"
            value={color}
            onChange={setColor}
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="category-description">Description</FieldLabel>
          <Textarea
            id="category-description"
            rows={2}
            placeholder="À quoi sert cette catégorie ?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </Field>
      </FieldGroup>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          Annuler
        </Button>
        <Button type="submit">
          {category ? "Enregistrer" : "Créer la catégorie"}
        </Button>
      </DialogFooter>
    </form>
  );
}
