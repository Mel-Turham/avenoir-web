import type { ReactNode } from "react";
import { PageHeaderSkeleton } from "@/components/layout/page-header-skeleton";
import {
  KpiGridSkeleton,
  WeekOverviewSkeleton,
} from "@/components/stats-skeletons";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const WEEK_BARS = [
  "h-1/3",
  "h-2/3",
  "h-1/2",
  "h-4/5",
  "h-2/5",
  "h-1/6",
  "h-1/12",
];

export function DashboardSkeleton() {
  return (
    <div className="flex min-h-full flex-col">
      <PageHeaderSkeleton />
      <DashboardBodySkeleton />
    </div>
  );
}

export function DashboardBodySkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Chargement du tableau de bord"
      className="flex flex-col gap-6 p-4 md:p-6"
    >
      <KpiGridSkeleton />

      <div className="grid gap-6 lg:grid-cols-3">
        <PanelSkeleton className="lg:col-span-2" bodyClassName="px-3 pb-3">
          <div className="flex flex-col">
            {Array.from({ length: 4 }, (_, i) => (
              <div
                // biome-ignore lint/suspicious/noArrayIndexKey: liste statique
                key={i}
                className="flex items-center gap-4 px-2 py-2.5"
              >
                <Skeleton className="h-3 w-24 shrink-0 rounded-md" />
                <Skeleton className="h-10 w-1 shrink-0 rounded-full" />
                <div className="flex flex-1 flex-col gap-1.5">
                  <Skeleton className="h-3.5 w-2/5 rounded-md" />
                  <Skeleton className="h-3 w-1/4 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        </PanelSkeleton>

        <PanelSkeleton>
          <div className="flex items-center gap-4">
            <Skeleton className="size-21 shrink-0 rounded-full" />
            <div className="flex flex-col gap-2">
              <Skeleton className="h-8 w-24 rounded-lg" />
              <Skeleton className="h-3.5 w-32 rounded-md" />
            </div>
          </div>
          <div className="mt-6 flex h-40 items-end gap-2">
            {WEEK_BARS.map((height, i) => (
              <div
                // biome-ignore lint/suspicious/noArrayIndexKey: liste statique
                key={i}
                className="flex h-full flex-1 flex-col items-center justify-end gap-2"
              >
                <Skeleton className={cn("w-full rounded-lg", height)} />
                <Skeleton className="h-3 w-6 rounded-md" />
              </div>
            ))}
          </div>
        </PanelSkeleton>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <PanelSkeleton className="lg:col-span-2" bodyClassName="px-0 pb-0">
          <ul className="divide-y divide-border/70 border-t border-border/70">
            {Array.from({ length: 5 }, (_, i) => (
              <li
                // biome-ignore lint/suspicious/noArrayIndexKey: liste statique
                key={i}
                className="flex items-center gap-3 px-4 py-3 sm:px-5"
              >
                <Skeleton className="size-4 shrink-0 rounded-md" />
                <Skeleton className="hidden h-3 w-16 shrink-0 rounded-md sm:block" />
                <Skeleton className="h-3.5 flex-1 rounded-md" />
                <Skeleton className="hidden h-5 w-16 shrink-0 rounded-full sm:block" />
                <Skeleton className="hidden h-3 w-20 shrink-0 rounded-md sm:block" />
                <Skeleton className="size-6 shrink-0 rounded-full" />
              </li>
            ))}
          </ul>
        </PanelSkeleton>

        <PanelSkeleton bodyClassName="px-3 pb-3">
          <Skeleton className="mx-2 mb-3 h-2 rounded-full" />
          <div className="flex flex-col">
            {Array.from({ length: 4 }, (_, i) => (
              <div
                // biome-ignore lint/suspicious/noArrayIndexKey: liste statique
                key={i}
                className="flex items-center gap-3 px-2 py-2"
              >
                <Skeleton className="size-8 shrink-0 rounded-full" />
                <div className="flex flex-1 flex-col gap-1.5">
                  <Skeleton className="h-3.5 w-3/5 rounded-md" />
                  <Skeleton className="h-3 w-2/5 rounded-md" />
                </div>
                <Skeleton className="h-3 w-8 shrink-0 rounded-md" />
              </div>
            ))}
          </div>
        </PanelSkeleton>
      </div>

      <WeekOverviewSkeleton />
    </div>
  );
}

function PanelSkeleton({
  className,
  bodyClassName,
  children,
}: {
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn("flex min-w-0 flex-col surface-shell", className)}>
      <div className="flex flex-1 flex-col surface-card">
        <div className="flex items-start gap-3 px-5 pt-4.5 pb-3">
          <div className="flex flex-1 flex-col gap-1.5">
            <Skeleton className="h-4.5 w-36 rounded-md" />
            <Skeleton className="h-3.5 w-48 max-w-full rounded-md" />
          </div>
          <Skeleton className="h-8 w-24 shrink-0 rounded-xl" />
        </div>
        <div className={cn("flex-1 px-5 pb-5", bodyClassName)}>{children}</div>
      </div>
      <div className="px-3 pt-2.5 pb-1.5">
        <Skeleton className="h-3.5 w-1/2 rounded-md" />
      </div>
    </section>
  );
}
