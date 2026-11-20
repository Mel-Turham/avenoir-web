"use client";

import type { CSSProperties } from "react";
import { formatEventRange } from "@/features/calendar/lib/events";
import type { CalendarEvent } from "@/features/calendar/types";
import { useSettings } from "@/features/settings/hooks/use-settings";
import { MiniAvatarStack } from "@/features/team/components/member-avatar";
import { COLORS } from "@/lib/colors";
import { formatTime } from "@/lib/date";
import { cn } from "@/lib/utils";
import { useGetCategory, useMembers } from "@/store/app-store";

function useEventColor(event: CalendarEvent) {
  const getCategory = useGetCategory();
  const category = getCategory(event.categoryId);
  const key = category?.color ?? "gray";
  const tint = { "--event": `var(--system-${key})` } as CSSProperties;
  return { category, color: COLORS[key], tint };
}

export function EventBlock({
  event,
  height,
  onClick,
}: {
  event: CalendarEvent;
  height: number;
  onClick: () => void;
}) {
  const settings = useSettings();
  const members = useMembers();
  const { color, tint } = useEventColor(event);
  const attendees = members.filter((m) => event.attendeeIds.includes(m.id));
  const range = formatEventRange(event, settings.timeFormat);
  const tentative = event.status === "tentative";
  const cancelled = event.status === "cancelled";

  const compact = height < 40;
  const room = height - 12;
  const titleLines = room >= 64 ? 2 : 1;
  const textHeight = titleLines * 16 + 14;
  const showLocation = Boolean(event.location) && room >= textHeight + 14;
  const showPeople =
    attendees.length > 1 && room >= textHeight + (showLocation ? 14 : 0) + 26;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      title={`${event.title} · ${range}${tentative ? " · À confirmer" : ""}`}
      style={tint}
      className={cn(
        "event-tint @container relative flex h-full w-full flex-col overflow-hidden rounded-sm px-1.5 text-left transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        compact ? "justify-center" : "py-1.5",
        tentative &&
          "outline-1 -outline-offset-1 outline-current/40 outline-dashed",
        cancelled && "opacity-50",
        color.text,
      )}
    >
      {compact ? (
        <span className="truncate text-xs leading-4">
          <span className={cn("font-semibold", cancelled && "line-through")}>
            {event.title}
          </span>
          <span className="opacity-75 tabular-nums">
            {" "}
            {formatTime(event.start, settings.timeFormat)}
          </span>
        </span>
      ) : (
        <>
          <span
            className={cn(
              "text-xs leading-4 font-semibold wrap-break-word",
              titleLines === 2 ? "line-clamp-2" : "truncate",
              cancelled && "line-through",
            )}
          >
            {event.title}
          </span>
          <span className="truncate text-[11px] leading-[14px] opacity-75 tabular-nums">
            {range}
          </span>
          {showLocation && (
            <span className="truncate text-[11px] leading-[14px] opacity-75">
              {event.location}
            </span>
          )}
          {showPeople && (
            <span className="mt-auto hidden pt-1 @[6.5rem]:flex">
              <MiniAvatarStack members={attendees} max={3} />
            </span>
          )}
        </>
      )}
    </button>
  );
}

export function EventPill({
  event,
  onClick,
}: {
  event: CalendarEvent;
  onClick: () => void;
}) {
  const settings = useSettings();
  const { color } = useEventColor(event);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      title={event.title}
      className={cn(
        "flex w-full min-w-0 items-center gap-1.5 rounded-sm border px-1.5 py-[3px] text-left text-xs transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        color.pill,
        event.status === "tentative" && "border-dashed",
        event.status === "cancelled" && "line-through opacity-50",
      )}
    >
      {event.allDay && (
        <span className={cn("size-1.5 shrink-0 rounded-full", color.dot)} />
      )}
      <span className="truncate font-medium">{event.title}</span>
      {!event.allDay && (
        <span className="ml-auto shrink-0 opacity-80 tabular-nums">
          {formatTime(event.start, settings.timeFormat)}
        </span>
      )}
    </button>
  );
}
