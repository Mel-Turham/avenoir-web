"use client";

import {
  ArrowDown01Icon,
  ArrowUp01Icon,
  ArrowUpDownIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { isSameDay } from "date-fns";
import Link from "next/link";
import type { ReactNode } from "react";
import { EmptyState } from "@/components/empty-state";
import { CategoryActionsMenu } from "@/features/categories/components/category-actions-menu";
import {
  CategoryTile,
  categoryColorVar,
} from "@/features/categories/components/category-tile";
import type { CategoryStats } from "@/features/categories/lib/category-stats";
import type { Category } from "@/features/categories/types";
import { useSettings } from "@/features/settings/hooks/use-settings";
import { MiniAvatarStack } from "@/features/team/components/member-avatar";
import { capitalize, fmt, formatDuration, formatTime } from "@/lib/date";
import { cn } from "@/lib/utils";
import { useMembers } from "@/store/app-store";

export type CategorySortKey = "name" | "upcoming" | "week" | "tasks";
export type CategorySort = { key: CategorySortKey; dir: "asc" | "desc" };

export function CategoryTable({
  categories,
  statsOf,
  weekDays,
  now,
  sort,
  onSort,
  onEdit,
}: {
  categories: Category[];
  statsOf: (category: Category) => CategoryStats;
  weekDays: Date[];
  now: Date;
  sort: CategorySort;
  onSort: (key: CategorySortKey) => void;
  onEdit: (category: Category) => void;
}) {
  const members = useMembers();
  const settings = useSettings();
  const totals = categories.reduce(
    (acc, category) => {
      const stats = statsOf(category);
      return {
        minutes: acc.minutes + stats.weekMinutes,
        upcoming: acc.upcoming + stats.upcoming,
        openTasks: acc.openTasks + stats.openTasks,
      };
    },
    { minutes: 0, upcoming: 0, openTasks: 0 },
  );

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full min-w-270 text-sm">
          <thead className="text-left text-xs text-muted-foreground">
            <tr className="border-b">
              <SortableHead
                label="Catégorie"
                sortKey="name"
                sort={sort}
                onSort={onSort}
                className="pl-5"
              />
              <SortableHead
                label="Cette semaine"
                sortKey="week"
                sort={sort}
                onSort={onSort}
              />
              <th className="px-4 py-3 font-medium">Part</th>
              <SortableHead
                label="Événements"
                sortKey="upcoming"
                sort={sort}
                onSort={onSort}
              />
              <SortableHead
                label="Tâches"
                sortKey="tasks"
                sort={sort}
                onSort={onSort}
              />
              <th className="px-4 py-3 font-medium">Membres</th>
              <th className="px-4 py-3 font-medium">Prochain événement</th>
              <th className="w-12 pr-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {categories.map((category) => {
              const stats = statsOf(category);
              const color = categoryColorVar(category);
              const people = members.filter((m) =>
                stats.peopleIds.includes(m.id),
              );
              const peak = Math.max(...stats.dailyMinutes, 1);
              const done = stats.totalTasks - stats.openTasks;
              const progress = stats.totalTasks
                ? (done / stats.totalTasks) * 100
                : 0;

              return (
                <tr
                  key={category.id}
                  className="group transition-colors duration-150 hover:bg-muted/40"
                >
                  <td className="py-3.5 pr-4 pl-5">
                    <div className="flex items-center gap-3">
                      <CategoryTile category={category} size="sm" />
                      <div className="min-w-0">
                        <Link
                          href={`/calendar?category=${category.id}`}
                          className="block truncate font-medium transition-colors hover:text-primary"
                        >
                          {category.name}
                        </Link>
                        <p className="max-w-56 truncate text-xs text-muted-foreground">
                          {category.description ?? "Aucune description"}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="w-14 font-medium tabular-nums">
                        {stats.weekMinutes
                          ? formatDuration(stats.weekMinutes)
                          : "—"}
                      </span>
                      <div
                        className="flex h-6 items-end gap-0.5"
                        aria-hidden="true"
                      >
                        {stats.dailyMinutes.map((minutes, index) => {
                          const day = weekDays[index] as Date;
                          return (
                            <span
                              key={day.toISOString()}
                              className={cn(
                                "w-1.5 rounded-full bg-secondary",
                                !isSameDay(day, now) &&
                                  minutes > 0 &&
                                  "opacity-55",
                              )}
                              style={{
                                height: minutes
                                  ? `${Math.max((minutes / peak) * 100, 18)}%`
                                  : "18%",
                                background: minutes ? color : undefined,
                              }}
                            />
                          );
                        })}
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3.5">
                    <div className="flex w-32 items-center gap-2.5">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${stats.share}%`,
                            background: color,
                          }}
                        />
                      </div>
                      <span className="w-9 text-right text-xs tabular-nums">
                        {stats.share} %
                      </span>
                    </div>
                  </td>

                  <td className="px-4 py-3.5">
                    <p className="font-medium tabular-nums">
                      {stats.upcoming}{" "}
                      <span className="font-normal text-muted-foreground">
                        à venir
                      </span>
                    </p>
                    <p className="text-xs whitespace-nowrap text-muted-foreground tabular-nums">
                      {stats.weekEvents} cette semaine
                    </p>
                  </td>

                  <td className="px-4 py-3.5">
                    {stats.totalTasks === 0 ? (
                      <span className="text-muted-foreground">—</span>
                    ) : (
                      <div className="w-32 whitespace-nowrap">
                        <p className="tabular-nums">
                          <span className="font-medium">{stats.openTasks}</span>
                          <span className="text-muted-foreground">
                            {" "}
                            ouvertes / {stats.totalTasks}
                          </span>
                        </p>
                        <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-secondary">
                          <div
                            className="h-full rounded-full bg-system-green"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </td>

                  <td className="px-4 py-3.5">
                    {people.length > 0 ? (
                      <MiniAvatarStack
                        members={people}
                        max={4}
                        size="sm"
                        ringClassName="ring-card"
                      />
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </td>

                  <td className="max-w-56 px-4 py-3.5">
                    {stats.nextEvent ? (
                      <>
                        <p className="truncate font-medium">
                          {stats.nextEvent.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {capitalize(fmt(stats.nextEvent.start, "EEE d MMM"))}
                          {!stats.nextEvent.allDay &&
                            ` · ${formatTime(stats.nextEvent.start, settings.timeFormat)}`}
                        </p>
                      </>
                    ) : (
                      <span className="text-muted-foreground">
                        Rien de prévu
                      </span>
                    )}
                  </td>

                  <td className="py-3.5 pr-3 text-right">
                    <CategoryActionsMenu
                      category={category}
                      onEdit={onEdit}
                      className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 aria-expanded:opacity-100"
                    />
                  </td>
                </tr>
              );
            })}
            {categories.length === 0 && (
              <tr>
                <td colSpan={8}>
                  <EmptyState
                    illustration="noResults"
                    size="sm"
                    title="Aucun résultat"
                    description="Aucune catégorie ne correspond à votre recherche."
                  />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <footer className="flex flex-wrap items-center gap-x-6 gap-y-1 border-t px-5 py-3 text-sm text-muted-foreground">
        <span>
          <span className="font-medium text-foreground tabular-nums">
            {categories.length}
          </span>{" "}
          catégorie{categories.length > 1 ? "s" : ""}
        </span>
        <span>
          <span className="font-medium text-foreground tabular-nums">
            {formatDuration(totals.minutes)}
          </span>{" "}
          planifiées cette semaine
        </span>
        <span>
          <span className="font-medium text-foreground tabular-nums">
            {totals.upcoming}
          </span>{" "}
          événements à venir
        </span>
        <span>
          <span className="font-medium text-foreground tabular-nums">
            {totals.openTasks}
          </span>{" "}
          tâches ouvertes
        </span>
      </footer>
    </>
  );
}

function SortableHead({
  label,
  sortKey,
  sort,
  onSort,
  className,
}: {
  label: ReactNode;
  sortKey: CategorySortKey;
  sort: CategorySort;
  onSort: (key: CategorySortKey) => void;
  className?: string;
}) {
  const active = sort.key === sortKey;
  return (
    <th
      className={cn("px-4 py-3 font-medium", className)}
      aria-sort={
        active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"
      }
    >
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className={cn(
          "-ml-1.5 flex items-center gap-1 rounded-md px-1.5 py-0.5 transition-colors hover:bg-muted hover:text-foreground",
          active && "text-foreground",
        )}
      >
        {label}
        <HugeiconsIcon
          icon={
            active
              ? sort.dir === "asc"
                ? ArrowUp01Icon
                : ArrowDown01Icon
              : ArrowUpDownIcon
          }
          className="size-3.5"
        />
      </button>
    </th>
  );
}
