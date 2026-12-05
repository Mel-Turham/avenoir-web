"use client";

import { isToday, isTomorrow, max, startOfDay } from "date-fns";
import { motion, useReducedMotion } from "motion/react";
import { Calendar } from "@/components/ui/calendar";
import { UpcomingListSkeleton } from "@/features/calendar/components/calendar-skeleton";
import { formatEventRange } from "@/features/calendar/lib/events";
import type { CalendarEvent } from "@/features/calendar/types";
import { useSettings } from "@/features/settings/hooks/use-settings";
import { useNow } from "@/hooks/use-now";
import { COLORS } from "@/lib/colors";
import { capitalize, fmt, locale } from "@/lib/date";
import { cn } from "@/lib/utils";
import { useAppActions, useGetCategory } from "@/store/app-store";

const PANEL_WIDTH = 256;
const EASE_OUT = [0.23, 1, 0.32, 1] as const;

function dayLabel(day: Date) {
  if (isToday(day)) return "Aujourd'hui";
  if (isTomorrow(day)) return "Demain";
  return capitalize(fmt(day, "EEEE d MMMM"));
}

type UpcomingPanelProps = {
  date: Date;
  events: CalendarEvent[];
  onSelectDate: (day: Date) => void;
  loading?: boolean;
};

export function UpcomingPanel({
  date,
  events,
  onSelectDate,
  loading = false,
}: UpcomingPanelProps) {
  const { openDetail } = useAppActions();
  const settings = useSettings();
  const getCategory = useGetCategory();
  const now = useNow();
  const reduceMotion = useReducedMotion();

  const upcoming = events
    .filter((e) => e.end > now && e.status !== "cancelled")
    .sort((a, b) => a.start.getTime() - b.start.getTime())
    .slice(0, 8);

  const groups = new Map<string, { day: Date; events: CalendarEvent[] }>();
  for (const event of upcoming) {
    const day = startOfDay(max([event.start, now]));
    const key = day.toISOString();
    if (!groups.has(key)) groups.set(key, { day, events: [] });
    groups.get(key)?.events.push(event);
  }

  return (
    <motion.aside
      initial={{ width: 0, opacity: 0 }}
      animate={{ width: PANEL_WIDTH, opacity: 1 }}
      exit={{ width: 0, opacity: 0 }}
      transition={{
        width: { duration: reduceMotion ? 0 : 0.28, ease: EASE_OUT },
        opacity: { duration: reduceMotion ? 0.12 : 0.18, ease: EASE_OUT },
      }}
      className="hidden shrink-0 overflow-hidden xl:block"
    >
      <div className="flex h-full w-64 flex-col overflow-y-auto border-l">
        <div className="border-b p-3">
          <Calendar
            mode="single"
            locale={locale}
            weekStartsOn={settings.weekStartsOn}
            selected={date}
            month={date}
            onMonthChange={onSelectDate}
            onSelect={(day) => day && onSelectDate(day)}
            className="mx-auto p-0 [--cell-size:--spacing(8)]"
          />
        </div>

        <div className="flex flex-col gap-4 p-3">
          <h2 className="text-sm font-semibold">À venir</h2>
          {loading && <UpcomingListSkeleton />}
          {!loading && groups.size === 0 && (
            <p className="text-sm text-muted-foreground">
              Rien de prévu pour le moment.
            </p>
          )}
          {!loading &&
            [...groups.values()].map(({ day, events: dayEvents }) => (
              <section key={day.toISOString()} className="flex flex-col gap-1">
                <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {dayLabel(day)}
                </h3>
                {dayEvents.map((event) => {
                  const category = getCategory(event.categoryId);
                  return (
                    <button
                      key={event.id}
                      type="button"
                      onClick={() =>
                        openDetail({ type: "event", id: event.id })
                      }
                      className="-mx-2 flex gap-2.5 rounded-sm px-2 py-1.5 text-left transition-colors hover:bg-muted"
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "mt-1.5 size-2 shrink-0 rounded-full",
                          COLORS[category?.color ?? "gray"].dot,
                        )}
                      />
                      <span className="grid min-w-0 gap-0.5">
                        <span className="truncate text-sm font-medium">
                          {event.title}
                        </span>
                        <span className="truncate text-xs text-muted-foreground tabular-nums">
                          {formatEventRange(event, settings.timeFormat)}
                        </span>
                        {event.location && (
                          <span className="truncate text-xs text-muted-foreground">
                            {event.location}
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </section>
            ))}
        </div>
      </div>
    </motion.aside>
  );
}
