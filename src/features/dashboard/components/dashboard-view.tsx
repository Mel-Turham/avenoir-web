"use client";

import {
  Add01Icon,
  ArrowRight02Icon,
  CalendarCheckIn01Icon,
  CheckListIcon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  Location01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { differenceInMinutes } from "date-fns";
import Link from "next/link";
import type { ReactNode } from "react";
import { KpiCard } from "@/components/kpi-card";
import { PageHeader } from "@/components/layout/page-header";
import { Panel } from "@/components/panel";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { WeekBars } from "@/components/week-bars";
import { formatEventRange } from "@/features/calendar/lib/events";
import type { CalendarEvent } from "@/features/calendar/types";
import { CategoryOverview } from "@/features/categories/components/category-overview";
import { categoryColorVar } from "@/features/categories/components/category-tile";
import { useCategoryStats } from "@/features/categories/lib/category-stats";
import { DashboardBodySkeleton } from "@/features/dashboard/components/dashboard-skeleton";
import { useDashboardQuery } from "@/features/dashboard/hooks/use-stats";
import { useSettings } from "@/features/settings/hooks/use-settings";
import { PriorityChip } from "@/features/tasks/components/task-chips";
import { useTaskActions } from "@/features/tasks/hooks/use-task-actions";
import { dueLabel, taskKey } from "@/features/tasks/lib/task-meta";
import { LoadRing } from "@/features/team/components/load-ring";
import {
  MemberAvatar,
  MiniAvatarStack,
  STATUS_DOT,
  STATUS_LABELS,
} from "@/features/team/components/member-avatar";
import { useTeamStats } from "@/features/team/lib/team-stats";
import type { MemberStatus } from "@/features/team/types";
import { useCurrentUser } from "@/features/users/hooks/use-me";
import { displayName } from "@/features/users/lib/display-name";
import { useIsPersonal } from "@/features/workspaces/hooks/use-permissions";
import { teamSectionLabel } from "@/features/workspaces/lib/roles";
import { capitalize, fmt, formatDuration, formatTime } from "@/lib/date";
import { cn } from "@/lib/utils";
import {
  useAppActions,
  useAppStore,
  useGetCategory,
  useGetMember,
  useMembers,
} from "@/store/app-store";

const STATUS_ORDER: MemberStatus[] = ["available", "busy", "away"];

const AGENDA_LIMIT = 4;

export function DashboardView() {
  const { openNewEvent, openDetail } = useAppActions();
  const { updateTask } = useTaskActions();
  const workspaceId = useAppStore((s) => s.activeWorkspaceId);
  const { data: dashboard, isPending } = useDashboardQuery(workspaceId);
  const currentUser = useCurrentUser();
  const members = useMembers();
  const settings = useSettings();
  const getMember = useGetMember();
  const getCategory = useGetCategory();
  const { statsOf, weekDays, now } = useTeamStats();
  const categoryStats = useCategoryStats();
  const mine = dashboard?.me ?? null;
  const isPersonal = useIsPersonal();
  const firstName = currentUser ? displayName(currentUser).split(" ")[0] : "";

  const today = dashboard?.today ?? [];
  const remaining = today.filter((e) => e.allDay || e.end > now);
  const next = today.find((e) => !e.allDay && e.start > now);
  const ongoing = today.find((e) => !e.allDay && e.start <= now && e.end > now);
  const nowIndex = today.findIndex((e) => !e.allDay && e.end > now);
  const lastAgendaStart = Math.max(today.length - AGENDA_LIMIT, 0);
  const agendaStart =
    nowIndex === -1 ? lastAgendaStart : Math.min(nowIndex, lastAgendaStart);
  const agenda = today.slice(agendaStart, agendaStart + AGENDA_LIMIT);
  const hiddenAgenda = today.length - agenda.length;

  const taskTotals = dashboard?.tasks;
  const openCount = taskTotals?.open ?? 0;
  const doneTasks = taskTotals?.completed ?? 0;
  const totalTasks = taskTotals?.total ?? 0;
  const completion = taskTotals?.completion ?? 0;
  const priorityTasks = taskTotals?.priority ?? [];

  const team = members
    .map((member) => ({ member, stats: statsOf(member) }))
    .sort(
      (a, b) =>
        STATUS_ORDER.indexOf(a.stats.status) -
        STATUS_ORDER.indexOf(b.stats.status),
    );

  const categoryColor = (id: string) => {
    const category = getCategory(id);
    return category ? categoryColorVar(category) : "var(--muted-foreground)";
  };
  const greeting = now.getHours() < 18 ? "Bonjour" : "Bonsoir";

  const header = (
    <PageHeader
      title={firstName ? `${greeting}, ${firstName}` : greeting}
      description={capitalize(fmt(now, "EEEE d MMMM yyyy"))}
      actions={
        <Button onClick={() => openNewEvent()}>
          <HugeiconsIcon icon={Add01Icon} />
          <span className="hidden sm:inline">Nouvel événement</span>
        </Button>
      }
    />
  );

  if (isPending) {
    return (
      <div className="flex min-h-full flex-col">
        {header}
        <DashboardBodySkeleton />
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-col">
      {header}

      <main className="flex flex-col gap-6 p-4 md:p-6">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <KpiCard
            icon={
              <HugeiconsIcon icon={CalendarCheckIn01Icon} strokeWidth={2} />
            }
            accent="blue"
            label="Aujourd'hui"
            value={String(remaining.length)}
            detail={`${remaining.length > 1 ? "événements restants" : "événement restant"}`}
          />
          <KpiCard
            icon={<HugeiconsIcon icon={Clock01Icon} strokeWidth={2} />}
            accent="purple"
            label="Cette semaine"
            value={formatDuration(mine?.weekMinutes ?? 0)}
            detail={`planifiées sur ${mine?.weekEvents ?? 0} événements`}
          />
          <KpiCard
            icon={<HugeiconsIcon icon={CheckListIcon} strokeWidth={2} />}
            accent="orange"
            label="Tâches ouvertes"
            value={String(openCount)}
            detail={`dont ${mine?.openTasks ?? 0} pour vous`}
          />
          <KpiCard
            icon={
              <HugeiconsIcon icon={CheckmarkCircle02Icon} strokeWidth={2} />
            }
            accent="green"
            label="Progression"
            value={`${completion} %`}
            detail={`${doneTasks} sur ${totalTasks} tâches terminées`}
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <Panel
            className="lg:col-span-2"
            title="Agenda du jour"
            description={
              today.length === 0
                ? "Aucun événement aujourd'hui"
                : `${today.length} ${today.length > 1 ? "événements" : "événement"} au programme`
            }
            action={<SeeAll href="/calendar">Calendrier</SeeAll>}
            bodyClassName="px-3 pb-3"
            footer={
              <span className="flex items-center gap-2 px-1">
                <span
                  className={cn(
                    "size-2 rounded-full",
                    ongoing ? "bg-system-red" : "bg-system-green",
                  )}
                />
                {ongoing ? (
                  <span className="truncate">
                    En cours :{" "}
                    <span className="font-medium text-foreground">
                      {ongoing.title}
                    </span>{" "}
                    jusqu'à {formatTime(ongoing.end, settings.timeFormat)}
                  </span>
                ) : next ? (
                  <span className="truncate">
                    Prochain :{" "}
                    <span className="font-medium text-foreground">
                      {next.title}
                    </span>{" "}
                    dans {formatDuration(differenceInMinutes(next.start, now))}
                  </span>
                ) : (
                  "Plus rien de prévu aujourd'hui"
                )}
              </span>
            }
          >
            {today.length === 0 ? (
              <EmptyState>Profitez de cette journée libre.</EmptyState>
            ) : (
              <ol className="flex flex-col">
                {agenda.map((event, index) => (
                  <li key={event.id}>
                    {agendaStart + index === nowIndex && !ongoing && (
                      <NowLine label={formatTime(now, settings.timeFormat)} />
                    )}
                    <AgendaItem
                      event={event}
                      now={now}
                      color={categoryColor(event.categoryId)}
                      timeLabel={formatEventRange(event, settings.timeFormat)}
                      attendees={members.filter((m) =>
                        event.attendeeIds.includes(m.id),
                      )}
                      onOpen={() => openDetail({ type: "event", id: event.id })}
                    />
                  </li>
                ))}
                {nowIndex === -1 && (
                  <li>
                    <NowLine label={formatTime(now, settings.timeFormat)} />
                  </li>
                )}
                {hiddenAgenda > 0 && (
                  <li className="mt-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      render={<Link href="/calendar" />}
                      nativeButton={false}
                      className="w-full text-muted-foreground"
                    >
                      {hiddenAgenda === 1
                        ? "Voir l’autre événement"
                        : `Voir les ${hiddenAgenda} autres événements`}
                    </Button>
                  </li>
                )}
              </ol>
            )}
          </Panel>

          <Panel
            title="Votre semaine"
            description="Temps planifié par jour"
            footer={
              <span className="flex items-center justify-between gap-2 px-1">
                <span>
                  <span className="font-medium text-foreground tabular-nums">
                    {mine?.weekEvents ?? 0}
                  </span>{" "}
                  événements
                </span>
                <span>
                  <span className="font-medium text-foreground tabular-nums">
                    {mine?.openTasks ?? 0}
                  </span>{" "}
                  tâches ouvertes
                </span>
              </span>
            }
          >
            <div className="flex items-center gap-4">
              <LoadRing load={mine?.load ?? 0} size={84} stroke={8} />
              <div className="min-w-0">
                <p className="text-3xl font-semibold tracking-tight tabular-nums">
                  {formatDuration(mine?.weekMinutes ?? 0)}
                </p>
                <p className="text-sm text-muted-foreground">
                  sur 35 h de capacité
                </p>
              </div>
            </div>
            <WeekBars
              minutes={mine?.dailyMinutes ?? Array(7).fill(0)}
              days={dashboard?.weekDays ?? weekDays}
              now={now}
              color="var(--primary)"
              height="h-40"
              className="mt-6"
            />
          </Panel>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <Panel
            className="lg:col-span-2"
            title="Tâches prioritaires"
            description="Les plus urgentes de l'équipe"
            action={<SeeAll href="/tasks">Tout voir</SeeAll>}
            bodyClassName="px-0 pb-0"
            footer={
              <span className="flex items-center gap-3 px-1">
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
                  <span
                    className="block h-full rounded-full bg-system-green transition-[width] duration-500 ease-apple"
                    style={{ width: `${completion}%` }}
                  />
                </span>
                <span className="tabular-nums">
                  {doneTasks}/{totalTasks} terminées
                </span>
              </span>
            }
          >
            {priorityTasks.length === 0 ? (
              <div className="px-5 pb-5">
                <EmptyState>Toutes les tâches sont terminées.</EmptyState>
              </div>
            ) : (
              <ul className="divide-y divide-border/70 border-t border-border/70">
                {priorityTasks.map((task) => {
                  const due = dueLabel(task);
                  const assignee = task.assigneeId
                    ? getMember(task.assigneeId)
                    : undefined;
                  return (
                    <li
                      key={task.id}
                      className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/40 sm:px-5"
                    >
                      <Checkbox
                        checked={false}
                        onCheckedChange={() =>
                          updateTask(task.id, { completed: true })
                        }
                        aria-label={`Terminer « ${task.title} »`}
                      />
                      <span className="hidden w-16 shrink-0 font-mono text-xs text-muted-foreground sm:block">
                        {taskKey(task, getCategory(task.categoryId)?.name)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() =>
                            openDetail({ type: "task", id: task.id })
                          }
                          className="block w-full truncate text-left text-sm font-medium transition-colors hover:text-primary"
                        >
                          {task.title}
                        </button>
                        <span className="mt-1 flex min-w-0 items-center gap-2 sm:hidden">
                          <PriorityChip
                            task={task}
                            interactive={false}
                            variant="badge"
                          />
                          <span
                            className={cn(
                              "truncate text-xs",
                              due?.overdue
                                ? "font-medium text-system-red-text"
                                : "text-muted-foreground",
                            )}
                          >
                            {due ? due.label : "Sans échéance"}
                          </span>
                        </span>
                      </div>
                      <span className="hidden shrink-0 sm:block">
                        <PriorityChip
                          task={task}
                          interactive={false}
                          variant="badge"
                        />
                      </span>
                      <span
                        className={cn(
                          "hidden w-28 shrink-0 text-right text-xs sm:block",
                          due?.overdue
                            ? "font-medium text-system-red-text"
                            : "text-muted-foreground",
                        )}
                      >
                        {due ? due.label : "Sans échéance"}
                      </span>
                      {assignee ? (
                        <MemberAvatar member={assignee} size="sm" />
                      ) : (
                        <span className="size-6 shrink-0 rounded-full border border-dashed" />
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>

          <Panel
            title="Équipe maintenant"
            description={`${team.filter((t) => t.stats.status === "available").length} disponibles sur ${members.length}`}
            action={
              <SeeAll href="/team">{teamSectionLabel(isPersonal)}</SeeAll>
            }
            bodyClassName="px-3 pb-3"
          >
            <div className="mx-2 mb-3 flex h-2 gap-1">
              {STATUS_ORDER.map((status) => {
                const count = team.filter(
                  (t) => t.stats.status === status,
                ).length;
                return (
                  count > 0 && (
                    <span
                      key={status}
                      title={`${STATUS_LABELS[status]} · ${count}`}
                      className={cn("rounded-full", STATUS_DOT[status])}
                      style={{ flexGrow: count }}
                    />
                  )
                );
              })}
            </div>
            <ul className="flex flex-col">
              {team.map(({ member, stats }) => (
                <li key={member.id}>
                  <button
                    type="button"
                    onClick={() =>
                      openDetail({ type: "member", id: member.id })
                    }
                    className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-muted/60"
                  >
                    <span className="relative shrink-0">
                      <MemberAvatar member={member} size="default" />
                      <span
                        className={cn(
                          "absolute right-[14.6%] bottom-[14.6%] translate-x-1/2 translate-y-1/2 size-2.5 rounded-full ring-2 ring-card",
                          STATUS_DOT[stats.status],
                        )}
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">
                        {member.name}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {stats.activity ?? member.role}
                      </span>
                    </span>
                    <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                      {stats.load} %
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        <CategoryOverview
          categories={categoryStats.categories}
          statsOf={categoryStats.statsOf}
          totalMinutes={categoryStats.totalMinutes}
          weekDays={categoryStats.weekDays}
        />
      </main>
    </div>
  );
}

function AgendaItem({
  event,
  now,
  color,
  timeLabel,
  attendees,
  onOpen,
}: {
  event: CalendarEvent;
  now: Date;
  color: string;
  timeLabel: string;
  attendees: Parameters<typeof MiniAvatarStack>[0]["members"];
  onOpen: () => void;
}) {
  const past = !event.allDay && event.end <= now;
  const live = !event.allDay && event.start <= now && event.end > now;
  const progress = live
    ? (differenceInMinutes(now, event.start) /
        Math.max(differenceInMinutes(event.end, event.start), 1)) *
      100
    : 0;

  return (
    <button
      type="button"
      onClick={onOpen}
      className={cn(
        "flex w-full items-center gap-4 rounded-xl px-2 py-2.5 text-left transition-colors hover:bg-muted/60",
        live && "bg-system-red/6 hover:bg-system-red/10",
        past && "opacity-50",
      )}
    >
      <span className="w-24 shrink-0 text-xs text-muted-foreground tabular-nums">
        {timeLabel}
      </span>
      <span
        className="relative h-10 w-1 shrink-0 overflow-hidden rounded-full"
        style={{
          background: `color-mix(in oklab, ${color} ${live ? 30 : 100}%, transparent)`,
        }}
      >
        {live && (
          <span
            className="absolute inset-x-0 top-0 rounded-full"
            style={{ height: `${progress}%`, background: color }}
          />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2 text-sm font-medium">
          <span className="truncate">{event.title}</span>
          {live && (
            <span className="shrink-0 rounded-full bg-system-red px-1.5 py-0.5 text-[10px] font-semibold text-white uppercase">
              En cours
            </span>
          )}
        </span>
        {event.location && (
          <span className="flex items-center gap-1 truncate text-xs text-muted-foreground">
            <HugeiconsIcon icon={Location01Icon} className="size-3" />
            {event.location}
          </span>
        )}
      </span>
      {attendees.length > 1 && (
        <span className="hidden sm:block">
          <MiniAvatarStack members={attendees} size="sm" />
        </span>
      )}
    </button>
  );
}

function NowLine({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2 px-2 py-1" aria-hidden="true">
      <span className="w-24 shrink-0 text-xs font-semibold text-system-red-text tabular-nums">
        {label}
      </span>
      <span className="-ml-[3px] size-2 shrink-0 rounded-full bg-system-red" />
      <span className="h-px flex-1 bg-system-red/60" />
    </div>
  );
}

function SeeAll({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Button
      variant="ghost"
      size="sm"
      render={<Link href={href} />}
      nativeButton={false}
      className="-mr-2 text-muted-foreground"
    >
      {children}
      <HugeiconsIcon icon={ArrowRight02Icon} />
    </Button>
  );
}

function EmptyState({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-xl border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
      {children}
    </p>
  );
}
