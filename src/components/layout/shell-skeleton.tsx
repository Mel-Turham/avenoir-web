"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import { PageHeaderSkeleton } from "@/components/layout/page-header-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { CalendarSkeleton } from "@/features/calendar/components/calendar-skeleton";
import { CategoriesSkeleton } from "@/features/categories/components/categories-skeleton";
import { ChatSkeleton } from "@/features/chat/components/chat-skeleton";
import { DashboardSkeleton } from "@/features/dashboard/components/dashboard-skeleton";
import { MailSkeleton } from "@/features/mail/components/mail-skeleton";
import { SettingsSkeleton } from "@/features/settings/components/settings-skeleton";
import { TasksSkeleton } from "@/features/tasks/components/tasks-skeleton";
import { TeamSkeleton } from "@/features/team/components/team-skeleton";

const NAV_SKELETON = [
  { label: "w-28", items: ["w-28", "w-16", "w-24", "w-16", "w-20"] },
  { label: "w-24", items: ["w-24", "w-16"] },
];

export function ShellSkeleton() {
  const segment = useSelectedLayoutSegment();

  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Chargement"
      className="flex min-h-svh w-full bg-sidebar"
    >
      <SidebarSkeleton />
      <div className="flex h-svh min-w-0 flex-1 flex-col overflow-hidden bg-background md:m-2 md:ml-0 md:h-[calc(100svh-1rem)] md:rounded-2xl md:shadow-sm">
        {segment === "dashboard" ? (
          <DashboardSkeleton />
        ) : segment === "tasks" ? (
          <TasksSkeleton />
        ) : segment === "calendar" ? (
          <CalendarSkeleton />
        ) : segment === "chat" ? (
          <ChatSkeleton />
        ) : segment === "mail" ? (
          <MailSkeleton />
        ) : segment === "categories" ? (
          <CategoriesSkeleton />
        ) : segment === "team" ? (
          <TeamSkeleton />
        ) : segment === "settings" ? (
          <SettingsSkeleton />
        ) : (
          <PageSkeleton />
        )}
      </div>
    </div>
  );
}

export function SidebarSkeleton() {
  return (
    <div className="hidden h-svh w-64 shrink-0 flex-col p-2 md:flex">
      <div className="flex flex-col gap-2 p-2">
        <div className="flex h-12 items-center gap-2 px-3">
          <Skeleton className="size-8 shrink-0 rounded-xl" />
          <div className="flex flex-1 flex-col gap-1.5">
            <Skeleton className="h-3.5 w-28 rounded-md" />
            <Skeleton className="h-3 w-16 rounded-md" />
          </div>
        </div>
        <div className="mt-1 flex items-center gap-2">
          <Skeleton className="h-9 flex-1 rounded-xl" />
          <Skeleton className="size-9 shrink-0 rounded-xl" />
        </div>
      </div>

      <div className="flex flex-1 flex-col overflow-hidden">
        {NAV_SKELETON.map((group) => (
          <div key={group.label} className="flex flex-col p-2">
            <div className="flex h-8 items-center px-3">
              <Skeleton className={`h-3 rounded-md ${group.label}`} />
            </div>
            {group.items.map((width, index) => (
              <div
                // biome-ignore lint/suspicious/noArrayIndexKey: liste statique
                key={index}
                className="flex h-8 items-center gap-2 px-2.5"
              >
                <Skeleton className="size-4 shrink-0 rounded-md" />
                <Skeleton className={`h-3.5 rounded-md ${width}`} />
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-2 p-2">
        <div className="flex h-8 items-center gap-2 px-2.5">
          <Skeleton className="size-4 shrink-0 rounded-md" />
          <Skeleton className="h-3.5 w-20 rounded-md" />
        </div>
        <div className="flex h-12 items-center gap-2 rounded-2xl bg-card px-3">
          <Skeleton className="size-8 shrink-0 rounded-full" />
          <div className="flex flex-1 flex-col gap-1.5">
            <Skeleton className="h-3.5 w-24 rounded-md" />
            <Skeleton className="h-3 w-32 rounded-md" />
          </div>
        </div>
      </div>
    </div>
  );
}

function PageSkeleton() {
  return (
    <>
      <PageHeaderSkeleton />
      <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
        <Skeleton className="h-10 w-full max-w-md rounded-xl" />
        <Skeleton className="min-h-96 flex-1 rounded-3xl" />
      </div>
    </>
  );
}
