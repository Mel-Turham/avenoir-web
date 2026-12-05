import {
  Bookmark02Icon,
  Bug01Icon,
  CheckListIcon,
  Flag01Icon,
  FlashIcon,
  Idea01Icon,
  Rocket01Icon,
  StarIcon,
  Target02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import type {
  TaskColumn,
  TaskColumnIconKey,
  TaskStatus,
} from "@/features/tasks/types";
import { COLORS, type ColorKey } from "@/lib/colors";
import { cn } from "@/lib/utils";

const EXTRA_ICONS: Record<string, IconSvgElement> = {
  bookmark: Bookmark02Icon,
  flag: Flag01Icon,
  idea: Idea01Icon,
  rocket: Rocket01Icon,
  checklist: CheckListIcon,
  bug: Bug01Icon,
  star: StarIcon,
  flash: FlashIcon,
  target: Target02Icon,
};

const COLOR_CLASS: Record<
  ColorKey,
  { stroke: string; fill: string; bg: string }
> = {
  blue: {
    stroke: "stroke-system-blue",
    fill: "fill-system-blue",
    bg: "bg-system-blue",
  },
  purple: {
    stroke: "stroke-system-purple",
    fill: "fill-system-purple",
    bg: "bg-system-purple",
  },
  green: {
    stroke: "stroke-system-green",
    fill: "fill-system-green",
    bg: "bg-system-green",
  },
  yellow: {
    stroke: "stroke-system-yellow",
    fill: "fill-system-yellow",
    bg: "bg-system-yellow",
  },
  orange: {
    stroke: "stroke-system-orange",
    fill: "fill-system-orange",
    bg: "bg-system-orange",
  },
  pink: {
    stroke: "stroke-system-pink",
    fill: "fill-system-pink",
    bg: "bg-system-pink",
  },
  cyan: {
    stroke: "stroke-system-cyan",
    fill: "fill-system-cyan",
    bg: "bg-system-cyan",
  },
  gray: {
    stroke: "stroke-system-gray",
    fill: "fill-system-gray",
    bg: "bg-system-gray",
  },
};

export function StatusIcon({
  status,
  column,
  className,
}: {
  status: TaskStatus;
  column?: TaskColumn;
  className?: string;
}) {
  const iconKey = column?.icon ?? (status as TaskColumnIconKey);
  const color: ColorKey =
    column?.color ??
    (status === "done"
      ? "green"
      : status === "in_progress"
        ? "yellow"
        : "gray");

  if (iconKey === "done") {
    return (
      <svg
        viewBox="0 0 16 16"
        aria-hidden="true"
        className={cn("size-4", className)}
      >
        <circle cx="8" cy="8" r="7" className={COLOR_CLASS[color].fill} />
        <path
          d="m5 8.2 2 2 4-4.2"
          fill="none"
          stroke="white"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (iconKey === "in_progress") {
    return (
      <svg
        viewBox="0 0 16 16"
        aria-hidden="true"
        className={cn("size-4", className)}
      >
        <circle
          cx="8"
          cy="8"
          r="6.25"
          fill="none"
          strokeWidth="1.5"
          className={COLOR_CLASS[color].stroke}
        />
        <path
          d="M8 3.5a4.5 4.5 0 0 1 0 9Z"
          className={COLOR_CLASS[color].fill}
        />
      </svg>
    );
  }

  if (iconKey === "todo") {
    return (
      <svg
        viewBox="0 0 16 16"
        aria-hidden="true"
        className={cn("size-4", className)}
      >
        <circle
          cx="8"
          cy="8"
          r="6.25"
          fill="none"
          strokeWidth="1.5"
          strokeDasharray="2.6 2"
          className={
            column ? COLOR_CLASS[color].stroke : "stroke-muted-foreground"
          }
        />
      </svg>
    );
  }

  const Icon = EXTRA_ICONS[iconKey] ?? Target02Icon;
  return (
    <HugeiconsIcon
      icon={Icon}
      aria-hidden="true"
      strokeWidth={1.9}
      className={cn("size-4", COLORS[color].text, className)}
    />
  );
}

export const TASK_COLUMN_ICON_OPTIONS: {
  value: TaskColumnIconKey;
  label: string;
}[] = [
  { value: "todo", label: "À faire" },
  { value: "in_progress", label: "En cours" },
  { value: "done", label: "Terminé" },
  { value: "bookmark", label: "Signet" },
  { value: "flag", label: "Drapeau" },
  { value: "star", label: "Étoile" },
  { value: "target", label: "Cible" },
  { value: "checklist", label: "Checklist" },
  { value: "flash", label: "Priorité" },
];

export function TaskColumnIconPreview({
  icon,
  color,
}: {
  icon: TaskColumnIconKey;
  color: ColorKey;
}) {
  return (
    <StatusIcon
      status={icon}
      column={{ id: "_", label: "", icon, color }}
      className="size-4"
    />
  );
}
