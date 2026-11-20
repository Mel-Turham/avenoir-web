"use client";

import {
  ArrowDown01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUp01Icon,
  ArrowUpDownIcon,
  Cancel01Icon,
  Mail01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { isSameDay } from "date-fns";
import { type ReactNode, useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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

const PAGE_SIZE = 6;

type SortKey = "name" | "load" | "tasks" | "week";
type Sort = { key: SortKey; dir: "asc" | "desc" };

export function MemberTable({
  members,
  statsOf,
  weekDays,
  now,
}: {
  members: Member[];
  statsOf: (member: Member) => MemberStats;
  weekDays: Date[];
  now: Date;
}) {
  const { openDetail } = useAppActions();
  const settings = useSettings();
  const [sort, setSort] = useState<Sort>({ key: "name", dir: "asc" });
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(0);

  const sorted = [...members].sort((a, b) => {
    const sa = statsOf(a);
    const sb = statsOf(b);
    const diff =
      sort.key === "name"
        ? a.name.localeCompare(b.name, "fr")
        : sort.key === "load"
          ? sa.load - sb.load
          : sort.key === "week"
            ? sa.weekMinutes - sb.weekMinutes
            : sa.openTasks - sb.openTasks;
    return sort.dir === "asc" ? diff : -diff;
  });

  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const current = Math.min(page, pageCount - 1);
  const rows = sorted.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE);

  const allSelected =
    members.length > 0 && members.every((m) => selected.has(m.id));
  const someSelected = !allSelected && members.some((m) => selected.has(m.id));
  const selectedMembers = members.filter((m) => selected.has(m.id));

  function toggleSort(key: SortKey) {
    setSort((s) =>
      s.key === key
        ? { key, dir: s.dir === "asc" ? "desc" : "asc" }
        : { key, dir: key === "name" ? "asc" : "desc" },
    );
  }

  function toggle(id: string, checked: boolean) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  return (
    <div className="overflow-hidden rounded-2xl border bg-card shadow-xs">
      {selectedMembers.length > 0 && (
        <div className="flex items-center gap-3 border-b bg-primary/6 px-5 py-2.5 text-sm">
          <span className="font-medium">
            {selectedMembers.length} membre
            {selectedMembers.length > 1 ? "s" : ""} sélectionné
            {selectedMembers.length > 1 ? "s" : ""}
          </span>
          <a
            href={`mailto:${selectedMembers.map((m) => m.email).join(",")}`}
            className={buttonVariants({
              variant: "outline",
              size: "sm",
              className: "ml-auto bg-background",
            })}
          >
            <HugeiconsIcon icon={Mail01Icon} />
            Envoyer un email
          </a>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSelected(new Set())}
          >
            <HugeiconsIcon icon={Cancel01Icon} />
            Effacer
          </Button>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[1080px] text-sm">
          <thead className="text-left text-xs text-muted-foreground">
            <tr className="border-b">
              <th className="w-12 py-3 pl-5">
                <Checkbox
                  checked={allSelected}
                  indeterminate={someSelected}
                  onCheckedChange={(checked) =>
                    setSelected(
                      checked ? new Set(members.map((m) => m.id)) : new Set(),
                    )
                  }
                  aria-label="Tout sélectionner"
                />
              </th>
              <SortableHead
                label="Membre"
                sortKey="name"
                sort={sort}
                onSort={toggleSort}
              />
              <th className="py-3 pr-4 font-medium">Statut</th>
              <th className="py-3 pr-4 font-medium">Contact</th>
              <SortableHead
                label="Cette semaine"
                sortKey="week"
                sort={sort}
                onSort={toggleSort}
              />
              <SortableHead
                label="Charge"
                sortKey="load"
                sort={sort}
                onSort={toggleSort}
              />
              <SortableHead
                label="Tâches"
                sortKey="tasks"
                sort={sort}
                onSort={toggleSort}
              />
              <th className="py-3 pr-4 font-medium">Prochain événement</th>
              <th className="w-12 py-3 pr-4" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {rows.map((member) => {
              const stats = statsOf(member);
              const isSelected = selected.has(member.id);
              const [from, to] = member.workHours;
              const peak = Math.max(...stats.dailyMinutes, 1);
              const progress = stats.totalTasks
                ? ((stats.totalTasks - stats.openTasks) / stats.totalTasks) *
                  100
                : 0;

              return (
                <tr
                  key={member.id}
                  data-selected={isSelected || undefined}
                  className="group transition-colors duration-150 hover:bg-muted/40 data-selected:bg-primary/4"
                >
                  <td className="py-4 pl-5">
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={(checked) => toggle(member.id, checked)}
                      aria-label={`Sélectionner ${member.name}`}
                    />
                  </td>

                  <td className="py-4 pr-4">
                    <div className="flex items-center gap-3">
                      <div className="relative shrink-0">
                        <MemberAvatar member={member} size="lg" />
                        <span
                          className={cn(
                            "absolute right-[14.6%] bottom-[14.6%] translate-x-1/2 translate-y-1/2 size-3 rounded-full ring-2 ring-card",
                            STATUS_DOT[stats.status],
                          )}
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex min-w-0 items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              openDetail({ type: "member", id: member.id })
                            }
                            className="block truncate font-medium transition-colors hover:text-primary"
                          >
                            {member.name}
                          </button>
                          <RoleBadge memberId={member.id} />
                        </div>
                        <p className="truncate text-xs text-muted-foreground">
                          {member.role} · {departmentLabel(member.department)}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {member.location}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="py-4 pr-4">
                    <span
                      className={cn(
                        "inline-flex max-w-40 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
                        STATUS_PILL[stats.status],
                      )}
                      title={stats.activity ?? undefined}
                    >
                      <span
                        className={cn(
                          "size-1.5 shrink-0 rounded-full",
                          STATUS_DOT[stats.status],
                        )}
                      />
                      <span className="truncate">
                        {stats.activity && stats.status === "busy"
                          ? "En réunion"
                          : (stats.activity ?? STATUS_LABELS[stats.status])}
                      </span>
                    </span>
                    <p className="mt-1 text-xs text-muted-foreground tabular-nums">
                      {formatHour(from, settings.timeFormat)} –{" "}
                      {formatHour(to, settings.timeFormat)}
                    </p>
                  </td>

                  <td className="max-w-52 py-4 pr-4">
                    <a
                      href={`mailto:${member.email}`}
                      className="block truncate transition-colors hover:text-primary"
                    >
                      {member.email}
                    </a>
                    <a
                      href={`tel:${member.phone.replace(/\s/g, "")}`}
                      className="block truncate text-xs text-muted-foreground tabular-nums transition-colors hover:text-foreground"
                    >
                      {member.phone}
                    </a>
                  </td>

                  <td className="py-4 pr-4">
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-7 items-end gap-0.5"
                        aria-hidden="true"
                      >
                        {stats.dailyMinutes.map((minutes, index) => {
                          const day = weekDays[index] as Date;
                          return (
                            <span
                              key={day.toISOString()}
                              className={cn(
                                "w-1.5 rounded-full bg-secondary",
                                !isSameDay(day, now) &&
                                  minutes > 0 &&
                                  "opacity-55",
                              )}
                              style={{
                                height: minutes
                                  ? `${Math.max((minutes / peak) * 100, 18)}%`
                                  : "18%",
                                background: minutes
                                  ? "var(--primary)"
                                  : undefined,
                              }}
                            />
                          );
                        })}
                      </div>
                      <div className="leading-tight">
                        <p className="font-medium tabular-nums">
                          {stats.weekMinutes
                            ? formatDuration(stats.weekMinutes)
                            : "—"}
                        </p>
                        <p className="text-xs whitespace-nowrap text-muted-foreground">
                          {stats.weekEvents} événements
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="py-4 pr-4">
                    <div className="flex items-center gap-2.5">
                      <LoadRing
                        load={stats.load}
                        size={34}
                        stroke={4}
                        label={false}
                      />
                      <span className="font-medium tabular-nums">
                        {stats.load} %
                      </span>
                    </div>
                  </td>

                  <td className="py-4 pr-4">
                    {stats.totalTasks === 0 ? (
                      <span className="text-muted-foreground">—</span>
                    ) : (
                      <div className="w-24 whitespace-nowrap">
                        <p className="tabular-nums">
                          <span className="font-medium">{stats.openTasks}</span>
                          <span className="text-muted-foreground">
                            {" "}
                            / {stats.totalTasks}
                          </span>
                        </p>
                        <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-secondary">
                          <div
                            className="h-full rounded-full bg-system-green"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </td>

                  <td className="max-w-48 py-4 pr-4">
                    {stats.nextEvent ? (
                      <button
                        type="button"
                        onClick={() =>
                          stats.nextEvent &&
                          openDetail({ type: "event", id: stats.nextEvent.id })
                        }
                        className="block max-w-full text-left"
                      >
                        <span className="block truncate font-medium transition-colors hover:text-primary">
                          {stats.nextEvent.title}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {capitalize(fmt(stats.nextEvent.start, "EEE d MMM"))}{" "}
                          ·{" "}
                          {formatTime(
                            stats.nextEvent.start,
                            settings.timeFormat,
                          )}
                        </span>
                      </button>
                    ) : (
                      <span className="text-muted-foreground">
                        Rien de prévu
                      </span>
                    )}
                  </td>

                  <td className="py-4 pr-4 text-right">
                    <MemberActionsMenu
                      member={member}
                      className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 aria-expanded:opacity-100"
                    />
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={9}>
                  <EmptyState
                    illustration="noResults"
                    size="sm"
                    title="Aucun résultat"
                    description="Aucun membre ne correspond à votre recherche."
                  />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-3 text-sm">
        <p className="text-muted-foreground">
          {sorted.length === 0 ? (
            "Aucun résultat"
          ) : (
            <>
              Affichage de{" "}
              <span className="font-medium text-foreground tabular-nums">
                {current * PAGE_SIZE + 1}–
                {Math.min((current + 1) * PAGE_SIZE, sorted.length)}
              </span>{" "}
              sur{" "}
              <span className="font-medium text-foreground tabular-nums">
                {sorted.length}
              </span>{" "}
              membres
            </>
          )}
        </p>
        <nav className="flex items-center gap-1" aria-label="Pagination">
          <Button
            variant="outline"
            size="icon-sm"
            disabled={current === 0}
            onClick={() => setPage(current - 1)}
            aria-label="Page précédente"
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} />
          </Button>
          {Array.from({ length: pageCount }, (_, i) => (
            <Button
              // biome-ignore lint/suspicious/noArrayIndexKey: numéros de page
              key={i}
              variant={i === current ? "default" : "ghost"}
              size="icon-sm"
              aria-current={i === current ? "page" : undefined}
              onClick={() => setPage(i)}
              className="tabular-nums"
            >
              {i + 1}
            </Button>
          ))}
          <Button
            variant="outline"
            size="icon-sm"
            disabled={current === pageCount - 1}
            onClick={() => setPage(current + 1)}
            aria-label="Page suivante"
          >
            <HugeiconsIcon icon={ArrowRight01Icon} />
          </Button>
        </nav>
      </footer>
    </div>
  );
}

function SortableHead({
  label,
  sortKey,
  sort,
  onSort,
}: {
  label: ReactNode;
  sortKey: SortKey;
  sort: Sort;
  onSort: (key: SortKey) => void;
}) {
  const active = sort.key === sortKey;
  return (
    <th
      className="py-3 pr-4 font-medium"
      aria-sort={
        active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"
      }
    >
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className={cn(
          "-ml-1.5 flex items-center gap-1 rounded-md px-1.5 py-0.5 transition-colors hover:bg-muted hover:text-foreground",
          active && "text-foreground",
        )}
      >
        {label}
        <HugeiconsIcon
          icon={
            active
              ? sort.dir === "asc"
                ? ArrowUp01Icon
                : ArrowDown01Icon
              : ArrowUpDownIcon
          }
          className="size-3.5"
        />
      </button>
    </th>
  );
}
