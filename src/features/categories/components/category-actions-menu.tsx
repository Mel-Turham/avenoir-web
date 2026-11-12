"use client";

import {
  Calendar03Icon,
  Copy01Icon,
  Delete02Icon,
  MoreHorizontalIcon,
  PencilEdit01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Category } from "@/features/categories/types";
import { cn } from "@/lib/utils";
import { newId, useAppStore } from "@/store/app-store";

export function CategoryActionsMenu({
  category,
  onEdit,
  className,
}: {
  category: Category;
  onEdit: (category: Category) => void;
  className?: string;
}) {
  const { categories, saveCategory, deleteCategory } = useAppStore();

  function duplicate() {
    const copy = {
      ...category,
      id: newId("cat"),
      name: `${category.name} (copie)`,
    };
    saveCategory(copy);
    sileo.success({ title: "Catégorie dupliquée", description: copy.name });
  }

  function remove() {
    if (categories.length <= 1) {
      sileo.error({
        title: "Impossible de supprimer la dernière catégorie",
        description: "Créez d'abord une autre catégorie pour celle-ci.",
      });
      return;
    }
    deleteCategory(category.id);
    sileo.show({
      title: "Catégorie supprimée",
      description:
        "Ses événements et tâches ont été déplacés dans une autre catégorie.",
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Actions pour ${category.name}`}
            className={cn("text-muted-foreground", className)}
          />
        }
      >
        <HugeiconsIcon icon={MoreHorizontalIcon} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuItem onClick={() => onEdit(category)}>
          <HugeiconsIcon icon={PencilEdit01Icon} />
          Modifier
        </DropdownMenuItem>
        <DropdownMenuItem onClick={duplicate}>
          <HugeiconsIcon icon={Copy01Icon} />
          Dupliquer
        </DropdownMenuItem>
        <DropdownMenuItem
          render={<Link href={`/calendar?category=${category.id}`} />}
        >
          <HugeiconsIcon icon={Calendar03Icon} />
          Voir dans le calendrier
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={remove}>
          <HugeiconsIcon icon={Delete02Icon} />
          Supprimer
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
