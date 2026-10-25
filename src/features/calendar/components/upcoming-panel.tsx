"use client";

import { Clock01Icon, Location01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { isToday, isTomorrow, startOfDay } from "date-fns";
import { motion, useReducedMotion } from "motion/react";
import { Calendar } from "@/components/ui/calendar";
import { formatEventRange } from "@/features/calendar/lib/events";
import type { CalendarEvent } from "@/features/calendar/types";
import { CategoryDot } from "@/features/categories/components/category-dot";
import { MiniAvatarStack } from "@/features/team/components/member-avatar";
import { useNow } from "@/hooks/use-now";
import { capitalize, fmt, locale } from "@/lib/date";
import { useAppStore } from "@/store/app-store";

const PANEL_WIDTH = 320;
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
};

export function UpcomingPanel({
  date,
  events,
  onSelectDate,
}: UpcomingPanelProps) {
  const { settings, getCategory, members, openDetail } = useAppStore();
  const now = useNow();
  const reduceMotion = useReducedMotion();

  const upcoming = events
    .filter((e) => e.end > now && e.status !== "cancelled")
    .sort((a, b) => a.start.getTime() - b.start.getTime())
    .slice(0, 8);

  const groups = new Map<string, { day: Date; events: CalendarEvent[] }>();
  for (const event of upcoming) {
    const day = startOfDay(event.start < now ? now : event.start);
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
      <div className="flex h-full w-80 flex-col overflow-y-auto border-l">
        <div className="border-b p-3">
          <Calendar
            mode="single"
            locale={locale}
            weekStartsOn={settings.weekStartsOn}
            selected={date}
            month={date}
            onMonthChange={onSelectDate}
            onSelect={(day) => day && onSelectDate(day)}
            className="mx-auto p-0 [--cell-size:--spacing(9)]"
          />
        </div>

        <div className="flex flex-col gap-5 p-4">
          <h2 className="text-sm font-semibold">À venir</h2>
          {groups.size === 0 && (
            <p className="text-sm text-muted-foreground">
              Rien de prévu pour le moment.
            </p>
          )}
          {[...groups.values()].map(({ day, events: dayEvents }) => (
            <section key={day.toISOString()} className="flex flex-col gap-2">
              <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {dayLabel(day)}
              </h3>
              {dayEvents.map((event) => {
                const category = getCategory(event.categoryId);
                const attendees = members.filter((m) =>
                  event.attendeeIds.includes(m.id),
                );
                return (
                  <button
                    key={event.id}
                    type="button"
                    onClick={() => openDetail({ type: "event", id: event.id })}
                    className="flex flex-col gap-1.5 rounded-lg border bg-card p-3 text-left transition-colors hover:bg-muted/50"
                  >
                    <span className="flex items-center gap-2 text-sm font-medium">
                      {category && <CategoryDot color={category.color} />}
                      <span className="truncate">{event.title}</span>
                    </span>
                    <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <HugeiconsIcon icon={Clock01Icon} className="size-3.5" />
                      {formatEventRange(event, settings.timeFormat)}
                    </span>
                    {event.location && (
                      <span className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                        <HugeiconsIcon
                          icon={Location01Icon}
                          className="size-3.5 shrink-0"
                        />
                        {event.location}
                      </span>
                    )}
                    {attendees.length > 1 && (
                      <MiniAvatarStack members={attendees} max={4} size="sm" />
                    )}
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
