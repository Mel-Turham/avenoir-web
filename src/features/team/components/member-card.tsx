"use client";

import {
  ArrowRight01Icon,
  Clock01Icon,
  Location01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/components/ui/button";
import { avatarGradient } from "@/components/user-avatar";
import { WeekBars } from "@/components/week-bars";
import { useSettings } from "@/features/settings/hooks/use-settings";
import { LoadRing } from "@/features/team/components/load-ring";
import { MemberActionsMenu } from "@/features/team/components/member-actions-menu";
import {
  MemberAvatar,
  STATUS_DOT,
  STATUS_LABELS,
} from "@/features/team/components/member-avatar";
import { RoleBadge } from "@/features/team/components/role-badge";
import { type MemberStats, STATUS_PILL } from "@/features/team/lib/team-stats";
import { departmentLabel, type Member } from "@/features/team/types";
import {
  capitalize,
  fmt,
  formatDuration,
  formatHour,
  formatTime,
} from "@/lib/date";
import { cn } from "@/lib/utils";
import { useAppActions } from "@/store/app-store";

export function MemberCard({
  member,
  stats,
  weekDays,
  now,
}: {
  member: Member;
  stats: MemberStats;
  weekDays: Date[];
  now: Date;
}) {
  const { openDetail } = useAppActions();
  const settings = useSettings();
  const showProfile = () => openDetail({ type: "member", id: member.id });
  const [from, to] = member.workHours;
  const activity =
    stats.activity && stats.status === "busy"
      ? `En réunion · ${stats.activity}`
      : (stats.activity ?? STATUS_LABELS[stats.status]);

  return (
    <article className="group flex flex-col surface-shell transition-shadow duration-300 ease-apple hover:shadow-[0_14px_36px_-10px_rgb(0_0_0/0.18)]">
      <div className="flex flex-1 flex-col overflow-hidden surface-card">
        <div className="relative h-20">
          <div
            className="absolute inset-0 opacity-40 dark:opacity-30"
            style={avatarGradient(member.id)}
          />
          <div className="absolute inset-0 bg-linear-to-b from-transparent to-card" />
          <MemberActionsMenu
            member={member}
            className="absolute top-2.5 right-2.5 bg-card/80 hover:bg-card"
          />
        </div>

        <div className="-mt-10 flex flex-1 flex-col px-5 pb-5">
          <div className="relative w-fit">
            <MemberAvatar
              member={member}
              size="xl"
              className="ring-4 ring-card"
            />
            <span
              className={cn(
                "absolute right-[14.6%] bottom-[14.6%] translate-x-1/2 translate-y-1/2 size-4 rounded-full ring-[3px] ring-card",
                STATUS_DOT[stats.status],
              )}
            />
          </div>

          <div className="mt-3 flex min-w-0 items-center gap-2">
            <h2 className="truncate text-lg font-semibold tracking-tight">
              <button
                type="button"
                onClick={showProfile}
                className="truncate transition-colors hover:text-primary"
              >
                {member.name}
              </button>
            </h2>
            <RoleBadge memberId={member.id} />
          </div>
          <p className="truncate text-sm text-muted-foreground">
            {member.role}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span
              className={cn(
                "flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
                STATUS_PILL[stats.status],
              )}
            >
              <span
                className={cn(
                  "size-1.5 shrink-0 rounded-full",
                  STATUS_DOT[stats.status],
                )}
              />
              <span className="truncate">{activity}</span>
            </span>
            <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-muted-foreground">
              {departmentLabel(member.department)}
            </span>
          </div>

          <div className="mt-5 flex items-center gap-5">
            <LoadRing load={stats.load} />
            <dl className="grid flex-1 grid-cols-3 gap-2">
              <Stat
                label="Planifié"
                value={
                  stats.weekMinutes ? formatDuration(stats.weekMinutes) : "—"
                }
              />
              <Stat label="Événements" value={String(stats.weekEvents)} />
              <Stat
                label="Tâches"
                value={
                  <>
                    {stats.openTasks}
                    <span className="font-normal text-muted-foreground">
                      /{stats.totalTasks}
                    </span>
                  </>
                }
              />
            </dl>
          </div>

          <WeekBars
            minutes={stats.dailyMinutes}
            days={weekDays}
            now={now}
            color="var(--primary)"
            height="h-24"
            className="mt-5"
          />
        </div>
      </div>

      <footer className="flex items-center gap-3 px-2.5 pt-2.5 pb-1.5 text-xs text-muted-foreground">
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <HugeiconsIcon icon={Location01Icon} className="size-3.5" />
              {member.location}
            </span>
            <span className="flex items-center gap-1 tabular-nums">
              <HugeiconsIcon icon={Clock01Icon} className="size-3.5" />
              {formatHour(from, settings.timeFormat)}–
              {formatHour(to, settings.timeFormat)}
            </span>
          </p>
          <p className="mt-0.5 truncate">
            {stats.nextEvent ? (
              <>
                Prochain :{" "}
                <span className="font-medium text-foreground">
                  {stats.nextEvent.title}
                </span>
                {" · "}
                {capitalize(fmt(stats.nextEvent.start, "EEE"))}{" "}
                {formatTime(stats.nextEvent.start, settings.timeFormat)}
              </>
            ) : (
              "Aucun événement à venir"
            )}
          </p>
        </div>
        <Button
          variant="outline"
          size="icon-sm"
          onClick={showProfile}
          aria-label={`Profil de ${member.name}`}
          className="shrink-0 bg-background"
        >
          <HugeiconsIcon icon={ArrowRight01Icon} />
        </Button>
      </footer>
    </article>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="order-last text-[11px] text-muted-foreground">{label}</dt>
      <dd className="text-base font-semibold tabular-nums">{value}</dd>
    </div>
  );
}
