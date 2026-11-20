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
import { ApiError } from "@/core/api/api-error";
import {
  useCreateCategory,
  useUpdateCategory,
} from "@/features/categories/hooks/use-category-mutations";
import {
  CATEGORY_DESCRIPTION_MAX,
  CATEGORY_NAME_MAX,
} from "@/features/categories/lib/category-limits";
import type { Category } from "@/features/categories/types";
import type { ColorKey } from "@/lib/colors";
import { selectCategories, useAppStore } from "@/store/app-store";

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
  const categories = useAppStore(selectCategories);
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const saving = createCategory.isPending || updateCategory.isPending;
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

    const cleanDescription = description.trim() || null;
    const callbacks = {
      onSuccess: (saved: Category) => {
        sileo.success({
          title: category ? "Catégorie modifiée" : "Catégorie créée",
          description: saved.name,
        });
        onDone();
      },
      onError: (failure: unknown) => {
        const apiError = ApiError.from(failure);
        if (apiError.status === 409 || apiError.status === 422) {
          setError(apiError.errors[0]?.message ?? apiError.message);
          return;
        }
        sileo.error({
          title: category ? "Modification impossible" : "Création impossible",
          description: apiError.message,
        });
      },
    };

    if (!category) {
      createCategory.mutate(
        { name: cleanName, color, description: cleanDescription },
        callbacks,
      );
      return;
    }

    const patch = {
      ...(cleanName !== category.name ? { name: cleanName } : {}),
      ...(color !== category.color ? { color } : {}),
      ...(cleanDescription !== (category.description ?? null)
        ? { description: cleanDescription }
        : {}),
    };
    if (!Object.keys(patch).length) return onDone();
    updateCategory.mutate({ categoryId: category.id, ...patch }, callbacks);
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
            maxLength={CATEGORY_NAME_MAX}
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
            maxLength={CATEGORY_DESCRIPTION_MAX}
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
        <Button type="submit" loading={saving} className="sm:min-w-36">
          {category ? "Enregistrer" : "Créer la catégorie"}
        </Button>
      </DialogFooter>
    </form>
  );
}
