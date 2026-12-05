"use client";

import {
  Clock01Icon,
  GridViewIcon,
  LeftToRightListBulletIcon,
  Search01Icon,
  UserAdd01Icon,
  UserCheck01Icon,
  UserGroupIcon,
  UserRemove01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { KpiCard } from "@/components/kpi-card";
import { PageHeader } from "@/components/layout/page-header";
import { TabTransition } from "@/components/tab-transition";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTeamStatsQuery } from "@/features/dashboard/hooks/use-stats";
import { InviteMemberDialog } from "@/features/team/components/invite-member-dialog";
import { MemberCard } from "@/features/team/components/member-card";
import { MemberTable } from "@/features/team/components/member-table";
import { PendingInvitations } from "@/features/team/components/pending-invitations";
import { TeamBodySkeleton } from "@/features/team/components/team-skeleton";
import { useMembersQuery } from "@/features/team/hooks/use-members";
import { useTeamStats } from "@/features/team/lib/team-stats";
import {
  DEPARTMENT_LABELS,
  type Department,
  type MemberStatus,
} from "@/features/team/types";
import {
  useCan,
  useIsPersonal,
} from "@/features/workspaces/hooks/use-permissions";
import { teamSectionLabel } from "@/features/workspaces/lib/roles";
import { selectInvitations, useAppStore } from "@/store/app-store";

type Layout = "cards" | "table";
type StatusFilter = MemberStatus | "all";

const STATUS_FILTERS: { id: StatusFilter; label: string }[] = [
  { id: "all", label: "Tous" },
  { id: "available", label: "Disponibles" },
  { id: "busy", label: "Occupés" },
  { id: "away", label: "Absents" },
];

const DEPARTMENT_ITEMS: Record<string, string> = {
  all: "Toutes les équipes",
  ...DEPARTMENT_LABELS,
};

export function TeamView() {
  const { members, statsOf, weekDays, now } = useTeamStats();
  const [layout, setLayout] = useState<Layout>("cards");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [department, setDepartment] = useState<Department | "all">("all");
  const [query, setQuery] = useState("");
  const [inviting, setInviting] = useState(false);
  const invitations = useAppStore(selectInvitations);
  const workspaceId = useAppStore((s) => s.activeWorkspaceId);
  const membersQuery = useMembersQuery(workspaceId);
  const teamStatsQuery = useTeamStatsQuery(workspaceId);
  const loading =
    membersQuery.isPending ||
    teamStatsQuery.isPending ||
    (members.length === 0 && (membersQuery.data?.members.length ?? 0) > 0);
  const canInvite = useCan()("invitations:manage");
  const isPersonal = useIsPersonal();

  const countBy = (s: StatusFilter) =>
    s === "all"
      ? members.length
      : members.filter((m) => statsOf(m).status === s).length;

  const q = query.trim().toLowerCase();
  const filtered = members.filter(
    (m) =>
      (status === "all" || statsOf(m).status === status) &&
      (department === "all" || m.department === department) &&
      (!q ||
        [m.name, m.role, m.email, m.location].some((v) =>
          v.toLowerCase().includes(q),
        )),
  );

  const avgLoad = Math.round(
    members.reduce((sum, m) => sum + statsOf(m).load, 0) /
      Math.max(members.length, 1),
  );

  return (
    <div className="flex min-h-full flex-col">
      <PageHeader
        title={teamSectionLabel(isPersonal)}
        description={`${members.length} ${members.length === 1 ? "membre" : "membres"} · ${countBy("available")} ${countBy("available") === 1 ? "disponible" : "disponibles"} maintenant`}
        actions={
          canInvite && (
            <Button onClick={() => setInviting(true)}>
              <HugeiconsIcon icon={UserAdd01Icon} />
              <span className="hidden sm:inline">Inviter des membres</span>
            </Button>
          )
        }
      />

      {loading ? (
        <TeamBodySkeleton layout={layout} />
      ) : (
        <div className="flex flex-col gap-6 p-4 md:p-6">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <KpiCard
              icon={<HugeiconsIcon icon={UserGroupIcon} />}
              accent="blue"
              label="Membres"
              value={String(members.length)}
              detail={
                invitations.length > 0
                  ? `+ ${invitations.length} ${invitations.length === 1 ? "invitation" : "invitations"} en attente`
                  : "dans l’espace"
              }
            />
            <KpiCard
              icon={<HugeiconsIcon icon={UserCheck01Icon} />}
              accent="green"
              label="Disponibles"
              value={String(countBy("available"))}
              detail={`sur ${members.length} ${members.length === 1 ? "membre" : "membres"}`}
            />
            <KpiCard
              icon={<HugeiconsIcon icon={Clock01Icon} />}
              accent="orange"
              label="Charge moyenne"
              value={`${avgLoad} %`}
              detail="de la capacité planifiée cette semaine"
            />
            <KpiCard
              icon={<HugeiconsIcon icon={UserRemove01Icon} />}
              accent="purple"
              label="Absents"
              value={String(countBy("away"))}
              detail={`sur ${members.length} ${members.length === 1 ? "membre" : "membres"}`}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Tabs
              value={status}
              onValueChange={(value) => setStatus(value as StatusFilter)}
              className="basis-full sm:basis-auto"
            >
              <TabsList
                aria-label="Filtrer par statut"
                className="w-full sm:w-fit"
              >
                {STATUS_FILTERS.map((filter) => (
                  <TabsTrigger
                    key={filter.id}
                    value={filter.id}
                    className="group/status px-2.5"
                  >
                    {filter.label}
                    <span className="hidden rounded-md bg-foreground/6 px-1.5 sm:inline text-xs text-muted-foreground tabular-nums group-data-active/status:text-foreground">
                      {countBy(filter.id)}
                    </span>
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>

            <div className="relative w-full sm:ml-auto sm:w-64">
              <HugeiconsIcon
                icon={Search01Icon}
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Nom, rôle, ville…"
                className="h-9 bg-background pl-9 shadow-xs"
              />
            </div>

            <Select
              items={DEPARTMENT_ITEMS}
              value={department}
              onValueChange={(v) => v && setDepartment(v as Department | "all")}
            >
              <SelectTrigger className="min-w-0 flex-1 border-border bg-background shadow-xs sm:w-48 sm:flex-none">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(DEPARTMENT_ITEMS).map(([id, label]) => (
                  <SelectItem key={id} value={id}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Tabs value={layout} onValueChange={(v) => setLayout(v as Layout)}>
              <TabsList>
                <TabsTrigger value="cards" aria-label="Vue cartes">
                  <HugeiconsIcon icon={GridViewIcon} />
                  <span className="hidden md:inline">Cartes</span>
                </TabsTrigger>
                <TabsTrigger value="table" aria-label="Vue liste">
                  <HugeiconsIcon icon={LeftToRightListBulletIcon} />
                  <span className="hidden md:inline">Liste</span>
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <TabTransition value={layout}>
            {layout === "cards" ? (
              filtered.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                  {filtered.map((member) => (
                    <MemberCard
                      key={member.id}
                      member={member}
                      stats={statsOf(member)}
                      weekDays={weekDays}
                      now={now}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState
                  illustration="noResults"
                  size="sm"
                  bordered
                  title="Aucun résultat"
                  description="Aucun membre ne correspond à votre recherche."
                />
              )
            ) : (
              <MemberTable
                members={filtered}
                statsOf={statsOf}
                weekDays={weekDays}
                now={now}
              />
            )}
          </TabTransition>

          {canInvite && <PendingInvitations />}
        </div>
      )}

      {canInvite && (
        <InviteMemberDialog open={inviting} onOpenChange={setInviting} />
      )}
    </div>
  );
}
