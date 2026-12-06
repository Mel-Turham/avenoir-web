"use client";

import { Location01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  differenceInMinutes,
  isToday,
  isTomorrow,
  max,
  startOfDay,
} from "date-fns";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { GoogleCalendar } from "@/components/ui/svgs/googleCalendar";
import { MicrosoftOutlook } from "@/components/ui/svgs/microsoftOutlook";
import { UpcomingListSkeleton } from "@/features/calendar/components/calendar-skeleton";
import {
  formatEventRange,
  IMPORTED_SOURCE_LABEL,
  importedSource,
} from "@/features/calendar/lib/events";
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
  return capitalize(fmt(day, "EEEE"));
}

function eventTiming(event: CalendarEvent, now: Date) {
  if (event.start <= now) return { live: true, label: "En cours" };
  const minutes = differenceInMinutes(event.start, now);
  if (!event.allDay && minutes < 60) {
    return { live: false, label: `Dans ${Math.max(minutes, 1)} min` };
  }
  return null;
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

        <div className="flex flex-col gap-5 p-3">
          <h2 className="flex items-center justify-between text-sm font-semibold">
            À venir
            {!loading && upcoming.length > 0 && (
              <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground tabular-nums">
                {upcoming.length}
              </span>
            )}
          </h2>
          {loading && <UpcomingListSkeleton />}
          {!loading && groups.size === 0 && (
            <p className="text-sm text-muted-foreground">
              Rien de prévu pour le moment.
            </p>
          )}
          {!loading &&
            [...groups.values()].map(({ day, events: dayEvents }) => (
              <section key={day.toISOString()} className="flex flex-col gap-2">
                <h3 className="flex items-baseline justify-between text-xs">
                  <span className="font-semibold text-foreground">
                    {dayLabel(day)}
                  </span>
                  <span className="text-muted-foreground tabular-nums">
                    {fmt(day, "d MMM")}
                  </span>
                </h3>
                <div className="flex flex-col gap-1.5">
                  {dayEvents.map((event) => {
                    const category = getCategory(event.categoryId);
                    const color = COLORS[category?.color ?? "gray"];
                    const timing = eventTiming(event, now);
                    const source = importedSource(event);
                    return (
                      <Button
                        key={event.id}
                        variant="ghost"
                        onClick={() =>
                          openDetail({ type: "event", id: event.id })
                        }
                        title={
                          source
                            ? `${event.title} · ${IMPORTED_SOURCE_LABEL[source]}`
                            : event.title
                        }
                        className={cn(
                          "relative h-auto w-full flex-col items-stretch gap-1 overflow-hidden rounded-xl border-border/70 bg-card py-2.5 pr-3 pl-4 text-left font-normal whitespace-normal shadow-xs transition-[background-color,border-color,box-shadow] duration-150 hover:border-border hover:bg-card hover:shadow-sm",
                          timing?.live && "border-primary/30",
                          event.status === "tentative" && "border-dashed",
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            "absolute inset-y-2 left-1.5 w-[3px] rounded-full",
                            color.dot,
                          )}
                        />
                        <span className="flex items-center gap-2 text-[11px] leading-4">
                          <span className="truncate font-medium text-muted-foreground tabular-nums">
                            {formatEventRange(event, settings.timeFormat)}
                          </span>
                          {timing && (
                            <span
                              className={cn(
                                "ml-auto flex shrink-0 items-center gap-1 font-medium",
                                timing.live
                                  ? "text-primary"
                                  : "text-muted-foreground",
                              )}
                            >
                              {timing.live && (
                                <span className="relative flex size-1.5">
                                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary/60 motion-reduce:hidden" />
                                  <span className="relative inline-flex size-1.5 rounded-full bg-primary" />
                                </span>
                              )}
                              {timing.label}
                            </span>
                          )}
                        </span>
                        <span className="line-clamp-2 text-[13px] leading-[1.15rem] font-semibold text-foreground">
                          {event.title}
                        </span>
                        {(event.location || source) && (
                          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            {event.location && (
                              <>
                                <HugeiconsIcon
                                  icon={Location01Icon}
                                  className="size-3.5 shrink-0"
                                />
                                <span className="truncate">
                                  {event.location}
                                </span>
                              </>
                            )}
                            {source === "google" && (
                              <GoogleCalendar className="ml-auto size-3.5 shrink-0" />
                            )}
                            {source === "outlook" && (
                              <MicrosoftOutlook className="ml-auto size-3.5 shrink-0" />
                            )}
                          </span>
                        )}
                      </Button>
                    );
                  })}
                </div>
              </section>
            ))}
        </div>
      </div>
    </motion.aside>
  );
}
