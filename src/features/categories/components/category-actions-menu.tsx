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
import { ApiError } from "@/core/api/api-error";
import { APP_ROUTES, withQuery } from "@/core/config/app-routes";
import {
  useCreateCategory,
  useDeleteCategory,
} from "@/features/categories/hooks/use-category-mutations";
import { CATEGORY_NAME_MAX } from "@/features/categories/lib/category-limits";
import type { Category } from "@/features/categories/types";
import { useCan } from "@/features/workspaces/hooks/use-permissions";
import { cn } from "@/lib/utils";
import { selectCategories, useAppStore } from "@/store/app-store";

export function CategoryActionsMenu({
  category,
  onEdit,
  className,
}: {
  category: Category;
  onEdit: (category: Category) => void;
  className?: string;
}) {
  const categories = useAppStore(selectCategories);
  const createCategory = useCreateCategory();
  const deleteCategory = useDeleteCategory();
  const canManage = useCan()("categories:manage");

  const fail = (title: string) => (error: unknown) =>
    sileo.error({ title, description: ApiError.from(error).message });

  function copyName() {
    const taken = new Set(categories.map((c) => c.name.toLowerCase()));
    for (let n = 1; ; n++) {
      const suffix = n === 1 ? " (copie)" : ` (copie ${n})`;
      const name = `${category.name.slice(0, CATEGORY_NAME_MAX - suffix.length)}${suffix}`;
      if (!taken.has(name.toLowerCase())) return name;
    }
  }

  function duplicate() {
    createCategory.mutate(
      {
        name: copyName(),
        color: category.color,
        description: category.description ?? null,
      },
      {
        onSuccess: (copy) =>
          sileo.success({
            title: "Catégorie dupliquée",
            description: copy.name,
          }),
        onError: fail("Duplication impossible"),
      },
    );
  }

  function remove() {
    deleteCategory.mutate(category.id, {
      onSuccess: ({ fallbackCategoryId, movedTasks, movedEvents }) => {
        const fallback = categories.find((c) => c.id === fallbackCategoryId);
        const moved = movedTasks + movedEvents;
        sileo.show({
          title: "Catégorie supprimée",
          description: moved
            ? `${moved} élément${moved > 1 ? "s" : ""} déplacé${moved > 1 ? "s" : ""} dans « ${fallback?.name ?? "une autre catégorie"} ».`
            : category.name,
        });
      },
      onError: fail("Suppression impossible"),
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
        {canManage && (
          <>
            <DropdownMenuItem onClick={() => onEdit(category)}>
              <HugeiconsIcon icon={PencilEdit01Icon} />
              Modifier
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={duplicate}
              disabled={createCategory.isPending}
            >
              <HugeiconsIcon icon={Copy01Icon} />
              Dupliquer
            </DropdownMenuItem>
          </>
        )}
        <DropdownMenuItem
          render={
            <Link
              href={withQuery(APP_ROUTES.calendar, { category: category.id })}
            />
          }
        >
          <HugeiconsIcon icon={Calendar03Icon} />
          Voir dans le calendrier
        </DropdownMenuItem>
        {canManage && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={remove}
              disabled={deleteCategory.isPending}
            >
              <HugeiconsIcon icon={Delete02Icon} />
              Supprimer
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
