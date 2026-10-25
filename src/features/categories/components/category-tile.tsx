import {
  BeachIcon,
  Briefcase01Icon,
  Coffee01Icon,
  Dumbbell01Icon,
  Tag01Icon,
  Target02Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import type { Category } from "@/features/categories/types";
import { cn } from "@/lib/utils";

const ICONS: Record<string, IconSvgElement> = {
  "cat-meeting": UserGroupIcon,
  "cat-focus": Target02Icon,
  "cat-client": Briefcase01Icon,
  "cat-personal": Coffee01Icon,
  "cat-sport": Dumbbell01Icon,
  "cat-leave": BeachIcon,
};

export const categoryColorVar = (category: Category) =>
  `var(--system-${category.color})`;

export function CategoryTile({
  category,
  size = "md",
  className,
}: {
  category: Category;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const color = categoryColorVar(category);

  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center text-white",
        size === "sm" && "size-8 rounded-[10px] [&_svg]:size-4",
        size === "md" && "size-11 rounded-[13px] [&_svg]:size-5",
        size === "lg" && "size-14 rounded-2xl [&_svg]:size-6",
        className,
      )}
      style={{
        background: `linear-gradient(145deg, color-mix(in oklab, ${color} 70%, white), ${color})`,
        boxShadow: `0 3px 8px color-mix(in oklab, ${color} 35%, transparent), 0 0 0 1px color-mix(in oklab, ${color} 55%, white), inset 0 1px 2px rgb(255 255 255 / 50%), inset 0 -1px 1.5px color-mix(in oklab, ${color} 65%, black)`,
      }}
    >
      <HugeiconsIcon icon={ICONS[category.id] ?? Tag01Icon} strokeWidth={2} />
    </span>
  );
}
