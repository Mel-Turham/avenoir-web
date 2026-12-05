"use client";

import { DragDropProvider } from "@dnd-kit/react";
import { addMinutes, isSameDay, startOfDay } from "date-fns";
import { useEffect, useRef } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DraggableEvent,
  DraggableTask,
  DragPreviewProvider,
  useDayDrop,
  useEventDrag,
} from "@/features/calendar/components/calendar-dnd";
import {
  dayBlocks,
  EventBlockSkeleton,
} from "@/features/calendar/components/calendar-skeleton";
import {
  EventBlock,
  EventPill,
} from "@/features/calendar/components/event-chip";
import { TaskChip } from "@/features/calendar/components/task-chip";
import { ALLDAY_EVENT, TIMED_EVENT } from "@/features/calendar/lib/event-dnd";
import {
  eventMinutes,
  eventsOn,
  layoutDay,
  occursOn,
} from "@/features/calendar/lib/events";
import type { CalendarEvent } from "@/features/calendar/types";
import { useSettings } from "@/features/settings/hooks/use-settings";
import { tasksOn } from "@/features/tasks/lib/task-calendar";
import type { Task } from "@/features/tasks/types";
import { useNow } from "@/hooks/use-now";
import { fmt, formatDuration, formatHour, isOffDay } from "@/lib/date";
import { DRAG_SENSORS } from "@/lib/dnd";
import { cn } from "@/lib/utils";
import { useAppActions } from "@/store/app-store";

const HOUR_HEIGHT = 64;
const MIN_BLOCK_HEIGHT = 26;
const HOURS = Array.from({ length: 24 }, (_, h) => h);
const MAX_ALLDAY_VISIBLE = 2;

type TimeGridProps = {
  days: Date[];
  events: CalendarEvent[];
  tasks: Task[];
  onSelectDay: (day: Date) => void;
  loading?: boolean;
};

export function TimeGrid({
  days,
  events,
  tasks,
  onSelectDay,
  loading = false,
}: TimeGridProps) {
  const settings = useSettings();
  const now = useNow();
  const scrollRef = useRef<HTMLDivElement>(null);
  const { preview, onDragMove, onDragEnd } = useEventDrag({
    hourHeight: HOUR_HEIGHT,
  });

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: settings.dayStartHour * HOUR_HEIGHT - 8,
    });
  }, [settings.dayStartHour]);

  const single = days.length === 1;
  const firstDay = days[0]?.toISOString();

  useEffect(() => {
    const scroller = scrollRef.current;
    if (!scroller || single || !firstDay) return;
    const today = scroller.querySelector<HTMLElement>("[data-today]");
    const gutter = scroller.querySelector<HTMLElement>("[data-gutter]");
    scroller.scrollTo({
      left: today ? today.offsetLeft - (gutter?.offsetWidth ?? 0) : 0,
    });
  }, [single, firstDay]);

  return (
    <DragDropProvider
      sensors={DRAG_SENSORS}
      onDragMove={onDragMove}
      onDragEnd={onDragEnd}
    >
      <DragPreviewProvider preview={preview}>
        <div ref={scrollRef} className="relative flex-1 overflow-auto">
          <div
            className={cn(
              "flex min-h-full flex-col",
              !single && "min-w-[calc(3rem+7*6.5rem)] md:min-w-190",
            )}
          >
            <div className="bg-background sticky top-0 z-20 border-b">
              <div className="flex">
                <div
                  data-gutter
                  className="sticky left-0 z-10 w-12 shrink-0 bg-background md:w-16"
                />
                {days.map((day) => {
                  const dayEvents = eventsOn(events, day);
                  const dayTasks = tasksOn(tasks, day);
                  const minutes = dayEvents.reduce(
                    (sum, e) => sum + eventMinutes(e),
                    0,
                  );
                  const today = isSameDay(day, now);
                  return (
                    <button
                      key={day.toISOString()}
                      type="button"
                      data-today={today || undefined}
                      onClick={() => onSelectDay(day)}
                      title={
                        minutes > 0
                          ? `${formatDuration(minutes)} planifiées`
                          : undefined
                      }
                      className="flex min-w-0 flex-1 basis-0 items-center gap-2 border-l px-2 py-2 text-left transition-colors hover:bg-muted/50 md:px-3"
                    >
                      <span
                        className={cn(
                          "flex size-8 shrink-0 items-center justify-center rounded-full text-base font-semibold tabular-nums",
                          today && "bg-primary text-primary-foreground",
                          !today &&
                            isOffDay(day, settings.weekendDays) &&
                            "text-muted-foreground",
                        )}
                      >
                        {fmt(day, "d")}
                      </span>
                      <span className="min-w-0 leading-tight">
                        <span
                          className={cn(
                            "block truncate text-xs font-medium capitalize",
                            today ? "text-foreground" : "text-muted-foreground",
                          )}
                        >
                          {fmt(day, single ? "EEEE" : "EEE")}
                        </span>
                        {loading ? (
                          <Skeleton className="mt-1 h-2.5 w-10 rounded-md" />
                        ) : (
                          <span className="block truncate text-xs text-muted-foreground">
                            {dayEvents.length > 0
                              ? `${dayEvents.length} évén.`
                              : dayTasks.length > 0
                                ? `${dayTasks.length} tâche${dayTasks.length > 1 ? "s" : ""}`
                                : "Libre"}
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex border-t">
                <div className="sticky left-0 z-10 flex w-12 shrink-0 items-center justify-center bg-background px-1.5 py-1.5 md:items-start md:justify-end text-[11px] text-muted-foreground md:w-16 md:px-2">
                  <span className="md:hidden">Jour</span>
                  <span className="hidden md:inline">Journée</span>
                </div>
                {days.map((day) => (
                  <AllDayCell
                    key={day.toISOString()}
                    day={day}
                    events={events}
                    tasks={tasks}
                    onSelectDay={onSelectDay}
                  />
                ))}
              </div>
            </div>

            <div className="relative flex flex-1">
              <div className="sticky left-0 z-10 w-12 shrink-0 bg-background md:w-16">
                {HOURS.map((h) => (
                  <div
                    key={h}
                    style={{ height: HOUR_HEIGHT }}
                    className="relative"
                  >
                    {h > 0 && (
                      <span className="absolute -top-2 right-1.5 text-[11px] md:right-2 text-muted-foreground tabular-nums">
                        {formatHour(h, settings.timeFormat)}
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {days.map((day, index) => (
                <DayColumn
                  key={day.toISOString()}
                  day={day}
                  events={events}
                  tasks={tasks}
                  now={now}
                  skeletonIndex={loading ? day.getDay() + index : null}
                />
              ))}
            </div>
          </div>
        </div>
      </DragPreviewProvider>
    </DragDropProvider>
  );
}

function AllDayCell({
  day,
  events,
  tasks,
  onSelectDay,
}: {
  day: Date;
  events: CalendarEvent[];
  tasks: Task[];
  onSelectDay: (day: Date) => void;
}) {
  const { openNewEvent, openDetail } = useAppActions();
  const { ref, isDropTarget } = useDayDrop(
    `allday-${day.toISOString()}`,
    day,
    ALLDAY_EVENT,
  );

  const allDayEvents = events.filter((e) => e.allDay && occursOn(e, day));
  const allDayTasks = tasksOn(tasks, day).filter((t) => !t.dueTime);
  const total = allDayEvents.length + allDayTasks.length;
  const hidden = total - MAX_ALLDAY_VISIBLE;

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: raccourci souris, le bouton « Nouvel événement » reste accessible au clavier
    // biome-ignore lint/a11y/noStaticElementInteractions: idem
    <div
      ref={ref}
      onClick={() =>
        openNewEvent({
          start: startOfDay(day),
          end: startOfDay(day),
          allDay: true,
        })
      }
      className={cn(
        "flex min-h-9 min-w-0 flex-1 basis-0 flex-col gap-1 border-l p-1 transition-colors",
        isDropTarget && "bg-primary/8",
      )}
    >
      {allDayEvents.slice(0, MAX_ALLDAY_VISIBLE).map((event) => (
        <DraggableEvent key={event.id} event={event} fromDay={day}>
          <EventPill
            event={event}
            onClick={() => openDetail({ type: "event", id: event.id })}
          />
        </DraggableEvent>
      ))}
      {allDayTasks
        .slice(0, Math.max(MAX_ALLDAY_VISIBLE - allDayEvents.length, 0))
        .map((task) => (
          <DraggableTask key={task.id} task={task} fromDay={day}>
            <TaskChip task={task} />
          </DraggableTask>
        ))}
      {hidden > 0 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelectDay(day);
          }}
          className="self-start px-1 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          +{hidden} de plus…
        </button>
      )}
    </div>
  );
}

function DayColumn({
  day,
  events,
  tasks,
  now,
  skeletonIndex,
}: {
  day: Date;
  events: CalendarEvent[];
  tasks: Task[];
  now: Date;
  skeletonIndex: number | null;
}) {
  const { openNewEvent, openDetail } = useAppActions();
  const settings = useSettings();
  const { ref, isDropTarget } = useDayDrop(
    `timed-${day.toISOString()}`,
    day,
    TIMED_EVENT,
  );
  const positioned = layoutDay(events, tasks, day);
  const today = isSameDay(day, now);
  const nowTop = (now.getHours() * 60 + now.getMinutes()) * (HOUR_HEIGHT / 60);

  function handleSlotClick(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const minutes = Math.floor(((e.clientY - rect.top) / HOUR_HEIGHT) * 4) * 15;
    const start = addMinutes(startOfDay(day), minutes);
    openNewEvent({
      start,
      end: addMinutes(start, settings.defaultEventMinutes),
    });
  }

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: créer un événement au clic sur un créneau
    // biome-ignore lint/a11y/noStaticElementInteractions: idem
    <div
      ref={ref}
      onClick={handleSlotClick}
      className={cn(
        "relative min-w-0 flex-1 basis-0 cursor-pointer border-l transition-colors",
        isOffDay(day, settings.weekendDays) && "bg-muted/40",
        isDropTarget && "bg-primary/5",
      )}
      style={{ height: HOUR_HEIGHT * 24 }}
    >
      {HOURS.map((h) => (
        <div
          key={h}
          style={{ top: h * HOUR_HEIGHT, height: HOUR_HEIGHT }}
          className="pointer-events-none absolute inset-x-0 border-t border-border/70"
        />
      ))}

      {skeletonIndex !== null &&
        dayBlocks(skeletonIndex).map(([start, duration]) => (
          <EventBlockSkeleton
            key={start}
            className="z-[1]"
            style={{
              top: (settings.dayStartHour + start) * HOUR_HEIGHT + 2,
              height: duration * HOUR_HEIGHT - 4,
            }}
          />
        ))}

      {skeletonIndex === null &&
        positioned.map(({ item, top, height, column, columns }) => {
          const blockHeight = Math.max(
            (height / 60) * HOUR_HEIGHT - 4,
            MIN_BLOCK_HEIGHT,
          );
          const slot = {
            fromDay: day,
            snapY: HOUR_HEIGHT / 4,
            className: "absolute z-[1]",
            style: {
              top: (top / 60) * HOUR_HEIGHT + 2,
              height: blockHeight,
              left: `calc(${(column / columns) * 100}% + 2px)`,
              width: `calc(${100 / columns}% - 4px)`,
            },
          };
          if (item.type === "task") {
            return (
              <DraggableTask key={item.task.id} task={item.task} {...slot}>
                <TaskChip task={item.task} />
              </DraggableTask>
            );
          }
          return (
            <DraggableEvent key={item.event.id} event={item.event} {...slot}>
              <EventBlock
                event={item.event}
                height={blockHeight}
                onClick={() => openDetail({ type: "event", id: item.event.id })}
              />
            </DraggableEvent>
          );
        })}

      {today && (
        <div
          className="pointer-events-none absolute inset-x-0 z-2 flex items-center"
          style={{ top: nowTop }}
        >
          <span className="-ml-1 size-2.5 rounded-full bg-system-red ring-2 ring-background" />
          <span className="h-0.5 flex-1 bg-system-red" />
        </div>
      )}
    </div>
  );
}
