import { format, startOfDay } from "date-fns";
import { fr } from "date-fns/locale";

export const locale = fr;

export type TimeFormat = "24h" | "12h";

export function fmt(date: Date, pattern: string) {
  return format(date, pattern, { locale: fr });
}

export function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function formatTime(date: Date, timeFormat: TimeFormat = "24h") {
  return timeFormat === "24h" ? fmt(date, "HH:mm") : format(date, "h:mm a");
}

export function formatHour(hour: number, timeFormat: TimeFormat = "24h") {
  if (timeFormat === "24h") return `${String(hour).padStart(2, "0")}:00`;
  const h = hour % 12 === 0 ? 12 : hour % 12;
  return `${h} ${hour < 12 ? "AM" : "PM"}`;
}

export function formatDuration(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${String(m).padStart(2, "0")}`;
}

export const TIME_SLOTS = Array.from({ length: 96 }, (_, i) => {
  const h = Math.floor(i / 4);
  const m = (i % 4) * 15;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
});

export function toTimeValue(date: Date) {
  return fmt(date, "HH:mm");
}

export function withTime(day: Date, time: string) {
  const [h, m] = time.split(":").map(Number);
  const d = startOfDay(day);
  d.setHours(h ?? 0, m ?? 0, 0, 0);
  return d;
}

export function isOffDay(day: Date, weekendDays: number[]) {
  return weekendDays.includes(day.getDay());
}
