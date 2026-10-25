"use client";

import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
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
import { COLOR_OPTIONS, COLORS, type ColorKey } from "@/lib/colors";
import { cn } from "@/lib/utils";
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
    toast.success(category ? "Catégorie modifiée" : "Catégorie créée", {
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
          <fieldset className="flex flex-wrap gap-2">
            <legend className="sr-only">Couleur</legend>
            {COLOR_OPTIONS.map((option) => (
              <label
                key={option.value}
                title={option.label}
                className={cn(
                  "flex size-8 cursor-pointer items-center justify-center rounded-full text-white ring-offset-2 ring-offset-background transition-shadow has-focus-visible:ring-2 has-focus-visible:ring-ring",
                  COLORS[option.value].dot,
                  color === option.value && "ring-2 ring-foreground",
                )}
              >
                <input
                  type="radio"
                  name="category-color"
                  value={option.value}
                  checked={color === option.value}
                  onChange={() => setColor(option.value)}
                  className="sr-only"
                  aria-label={option.label}
                />
                {color === option.value && (
                  <HugeiconsIcon icon={Tick02Icon} className="size-4" />
                )}
              </label>
            ))}
          </fieldset>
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
