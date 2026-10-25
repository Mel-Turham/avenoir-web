"use client";

import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { isSameDay } from "date-fns";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { UserAvatarStack } from "@/components/user-avatar";
import { CategoryActionsMenu } from "@/features/categories/components/category-actions-menu";
import {
  CategoryTile,
  categoryColorVar,
} from "@/features/categories/components/category-tile";
import type { CategoryStats } from "@/features/categories/lib/category-stats";
import type { Category } from "@/features/categories/types";
import { capitalize, fmt, formatDuration, formatTime } from "@/lib/date";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

export function CategoryCard({
  category,
  stats,
  weekDays,
  now,
  onEdit,
}: {
  category: Category;
  stats: CategoryStats;
  weekDays: Date[];
  now: Date;
  onEdit: (category: Category) => void;
}) {
  const { members, settings } = useAppStore();
  const color = categoryColorVar(category);
  const people = members.filter((m) => stats.peopleIds.includes(m.id));
  const peak = Math.max(...stats.dailyMinutes, 1);
  const href = `/calendar?category=${category.id}`;

  return (
    <article className="group flex flex-col rounded-3xl border border-foreground/5 bg-muted/45 p-1.5 shadow-[0_3px_14px_rgb(0_0_0/0.05)] transition-shadow duration-300 ease-apple hover:shadow-[0_12px_32px_-8px_rgb(0_0_0/0.16)]">
      <div className="flex flex-1 flex-col rounded-[calc(var(--radius-3xl)-7px)] bg-card p-4 shadow-[0_2px_5px_rgb(0_0_0/0.08),0_8px_18px_rgb(0_0_0/0.04)] sm:p-5">
        <header className="flex items-start gap-3">
          <CategoryTile category={category} />
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-base font-semibold tracking-tight">
              <Link
                href={href}
                className="transition-colors hover:text-primary"
              >
                {category.name}
              </Link>
            </h2>
            <p className="truncate text-sm text-muted-foreground">
              {category.description ?? "Aucune description"}
            </p>
          </div>
          <CategoryActionsMenu
            category={category}
            onEdit={onEdit}
            className="-mt-1 -mr-1.5"
          />
        </header>

        <div className="mt-5 flex items-end justify-between gap-3">
          <div>
            <p className="text-3xl font-semibold tracking-tight tabular-nums">
              {stats.weekMinutes ? formatDuration(stats.weekMinutes) : "0 h"}
            </p>
            <p className="text-xs text-muted-foreground">
              planifiées cette semaine
            </p>
          </div>
          <span
            className="rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums"
            style={{
              color,
              background: `color-mix(in oklab, ${color} 14%, transparent)`,
            }}
          >
            {stats.share} % du temps
          </span>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-1.5" aria-hidden="true">
          {stats.dailyMinutes.map((minutes, index) => {
            const day = weekDays[index] as Date;
            const today = isSameDay(day, now);
            return (
              <div
                key={day.toISOString()}
                className="flex flex-col items-center gap-1.5"
              >
                <div className="flex h-12 w-full items-end rounded-md bg-secondary/70">
                  <div
                    className={cn(
                      "w-full rounded-md transition-[height] duration-500 ease-apple",
                      !today && "opacity-55",
                    )}
                    style={{
                      height: minutes
                        ? `${Math.max((minutes / peak) * 100, 8)}%`
                        : 0,
                      background: color,
                    }}
                  />
                </div>
                <span
                  className={cn(
                    "text-[10px] text-muted-foreground uppercase",
                    today && "font-semibold text-foreground",
                  )}
                >
                  {fmt(day, "EEEEE")}
                </span>
              </div>
            );
          })}
        </div>

        <dl className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs whitespace-nowrap text-muted-foreground">
          <div className="flex gap-1">
            <dt className="order-last">à venir</dt>
            <dd className="font-semibold text-foreground tabular-nums">
              {stats.upcoming}
            </dd>
          </div>
          <div className="flex gap-1">
            <dt className="order-last">événements cette semaine</dt>
            <dd className="font-semibold text-foreground tabular-nums">
              {stats.weekEvents}
            </dd>
          </div>
          <div className="flex gap-1">
            <dt className="order-last">tâches ouvertes</dt>
            <dd className="font-semibold text-foreground tabular-nums">
              {stats.openTasks}
            </dd>
          </div>
        </dl>
      </div>

      <footer className="flex items-center gap-3 px-2.5 pt-2.5 pb-1.5">
        {people.length > 0 ? (
          <UserAvatarStack
            people={people}
            max={4}
            size="sm"
            ringClassName="ring-muted"
          />
        ) : (
          <span className="text-xs text-muted-foreground">
            Personne cette semaine
          </span>
        )}
        <p className="min-w-0 flex-1 truncate text-right text-xs text-muted-foreground">
          {stats.nextEvent ? (
            <>
              Prochain :{" "}
              <span className="font-medium text-foreground">
                {stats.nextEvent.title}
              </span>
              {" · "}
              {capitalize(fmt(stats.nextEvent.start, "EEE"))}{" "}
              {!stats.nextEvent.allDay &&
                formatTime(stats.nextEvent.start, settings.timeFormat)}
            </>
          ) : (
            "Rien de prévu"
          )}
        </p>
        <Link
          href={href}
          aria-label={`Voir ${category.name} dans le calendrier`}
          className={buttonVariants({
            variant: "outline",
            size: "icon-sm",
            className: "shrink-0 bg-background",
          })}
        >
          <HugeiconsIcon icon={ArrowRight01Icon} />
        </Link>
      </footer>
    </article>
  );
}

export function NewCategoryCard({ onCreate }: { onCreate: () => void }) {
  return (
    <button
      type="button"
      onClick={onCreate}
      className="flex min-h-72 flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-foreground/10 text-muted-foreground transition-colors duration-200 ease-apple hover:border-primary/40 hover:bg-primary/4 hover:text-foreground"
    >
      <span className="flex size-11 items-center justify-center rounded-2xl bg-muted text-xl">
        +
      </span>
      <span className="text-sm font-medium">Nouvelle catégorie</span>
      <span className="max-w-52 text-center text-xs">
        Regroupez vos événements et vos tâches avec une couleur dédiée.
      </span>
    </button>
  );
}
