"use client";

import {
  Building03Icon,
  Call02Icon,
  Clock01Icon,
  Location01Icon,
  Mail01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  DetailBody,
  DetailRow,
  DetailRows,
  DetailSection,
} from "@/components/detail-parts";
import { buttonVariants } from "@/components/ui/button";
import {
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { CategoryDot } from "@/features/categories/components/category-dot";
import { useSettings } from "@/features/settings/hooks/use-settings";
import { StatusIcon } from "@/features/tasks/components/status-icon";
import { dueLabel, sortTasks } from "@/features/tasks/lib/task-meta";
import {
  MemberAvatar,
  STATUS_DOT,
  STATUS_LABELS,
} from "@/features/team/components/member-avatar";
import {
  loadTone,
  STATUS_PILL,
  useTeamStats,
} from "@/features/team/lib/team-stats";
import { departmentLabel } from "@/features/team/types";
import { COLORS } from "@/lib/colors";
import {
  capitalize,
  fmt,
  formatDuration,
  formatHour,
  formatTime,
} from "@/lib/date";
import { cn } from "@/lib/utils";
import {
  selectEvents,
  selectTasks,
  useAppActions,
  useAppStore,
  useGetCategory,
} from "@/store/app-store";

export function MemberDetails({ id }: { id: string }) {
  const { openDetail } = useAppActions();
  const events = useAppStore(selectEvents);
  const tasks = useAppStore(selectTasks);
  const settings = useSettings();
  const getCategory = useGetCategory();
  const { members, statsOf } = useTeamStats();
  const member = members.find((m) => m.id === id);
  if (!member) return null;

  const stats = statsOf(member);
  const [from, to] = member.workHours;
  const now = new Date();
  const upcoming = events
    .filter(
      (e) =>
        e.attendeeIds.includes(member.id) &&
        e.end > now &&
        e.status !== "cancelled",
    )
    .sort((a, b) => a.start.getTime() - b.start.getTime())
    .slice(0, 5);
  const openTasks = tasks
    .filter((t) => t.assigneeId === member.id && t.status !== "done")
    .sort(sortTasks);

  return (
    <>
      <DrawerHeader className="items-center gap-3 px-6 pt-8 pb-5 text-center md:gap-3 md:text-center">
        <div className="relative">
          <MemberAvatar member={member} size="lg" />
          <span
            className={cn(
              "absolute right-[14.6%] bottom-[14.6%] translate-x-1/2 translate-y-1/2 size-3.5 rounded-full ring-[2.5px] ring-popover",
              STATUS_DOT[stats.status],
            )}
          />
        </div>
        <div>
          <DrawerTitle className="text-xl font-semibold tracking-tight">
            {member.name}
          </DrawerTitle>
          <DrawerDescription>{member.role}</DrawerDescription>
        </div>
        <div className="flex flex-wrap justify-center gap-1.5">
          <span
            className={cn(
              "flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
              STATUS_PILL[stats.status],
            )}
          >
            <span
              className={cn("size-1.5 rounded-full", STATUS_DOT[stats.status])}
            />
            {stats.activity && stats.status === "busy"
              ? `En réunion · ${stats.activity}`
              : (stats.activity ?? STATUS_LABELS[stats.status])}
          </span>
          <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-muted-foreground">
            {departmentLabel(member.department)}
          </span>
        </div>
        <div className="mt-1 grid w-full grid-cols-2 gap-2">
          <a
            href={`mailto:${member.email}`}
            className={buttonVariants({ variant: "outline" })}
          >
            <HugeiconsIcon icon={Mail01Icon} />
            Email
          </a>
          <a
            href={`tel:${member.phone.replace(/\s/g, "")}`}
            className={buttonVariants({ variant: "outline" })}
          >
            <HugeiconsIcon icon={Call02Icon} />
            Appeler
          </a>
        </div>
      </DrawerHeader>

      <DetailBody>
        <DetailRows>
          <DetailRow icon={Mail01Icon} label="Email">
            <span className="block truncate">{member.email}</span>
          </DetailRow>
          <DetailRow icon={Call02Icon} label="Téléphone">
            <span className="tabular-nums">{member.phone}</span>
          </DetailRow>
          <DetailRow icon={Location01Icon} label="Ville">
            {member.location}
          </DetailRow>
          <DetailRow icon={Building03Icon} label="Équipe">
            {departmentLabel(member.department)}
          </DetailRow>
          <DetailRow icon={Clock01Icon} label="Horaires">
            <span className="tabular-nums">
              {formatHour(from, settings.timeFormat)} –{" "}
              {formatHour(to, settings.timeFormat)}
            </span>
          </DetailRow>
        </DetailRows>

        <DetailSection title="Cette semaine">
          <div className="rounded-xl border bg-card p-4">
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-semibold tracking-tight tabular-nums">
                {stats.load} %
              </span>
              <span className="text-xs text-muted-foreground">de charge</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
              <div
                className={cn("h-full rounded-full", loadTone(stats.load))}
                style={{ width: `${stats.load}%` }}
              />
            </div>
            <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
              <MiniStat
                label="Planifié"
                value={formatDuration(stats.weekMinutes)}
              />
              <MiniStat label="Événements" value={String(stats.weekEvents)} />
              <MiniStat
                label="Tâches ouvertes"
                value={String(stats.openTasks)}
              />
            </dl>
          </div>
        </DetailSection>

        <DetailSection title="Prochains événements">
          {upcoming.length === 0 ? (
            <p className="text-sm text-muted-foreground">Rien de prévu.</p>
          ) : (
            <ul className="divide-y overflow-hidden rounded-xl border bg-card">
              {upcoming.map((event) => {
                const category = getCategory(event.categoryId);
                return (
                  <li key={event.id}>
                    <button
                      type="button"
                      onClick={() =>
                        openDetail({ type: "event", id: event.id })
                      }
                      className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-muted/60"
                    >
                      <span
                        className={cn(
                          "h-8 w-1 shrink-0 rounded-full",
                          COLORS[category?.color ?? "gray"].dot,
                        )}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">
                          {event.title}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {capitalize(fmt(event.start, "EEE d MMM"))}
                          {!event.allDay &&
                            ` · ${formatTime(event.start, settings.timeFormat)}`}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </DetailSection>

        <DetailSection title={`Tâches ouvertes · ${openTasks.length}`}>
          {openTasks.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Aucune tâche en cours.
            </p>
          ) : (
            <ul className="divide-y overflow-hidden rounded-xl border bg-card">
              {openTasks.map((task) => {
                const due = dueLabel(task);
                const category = getCategory(task.categoryId);
                return (
                  <li key={task.id}>
                    <button
                      type="button"
                      onClick={() => openDetail({ type: "task", id: task.id })}
                      className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-muted/60"
                    >
                      <StatusIcon status={task.status} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">
                          {task.title}
                        </span>
                        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          {category && (
                            <CategoryDot
                              color={category.color}
                              className="size-1.5"
                            />
                          )}
                          {category?.name}
                          {due && (
                            <span
                              className={cn(
                                due.overdue && "text-system-red-text",
                              )}
                            >
                              · {due.label}
                            </span>
                          )}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </DetailSection>
      </DetailBody>
    </>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="order-last text-[11px] text-muted-foreground">{label}</dt>
      <dd className="text-sm font-semibold tabular-nums">{value}</dd>
    </div>
  );
}
