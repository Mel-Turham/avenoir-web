import { PageHeaderSkeleton } from "@/components/layout/page-header-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { SETTINGS_GROUPS } from "@/features/settings/lib/settings-sections";
import { cn } from "@/lib/utils";

const CARDS = [
  {
    title: "w-28",
    rows: [
      ["w-24", "w-56", "w-44"],
      ["w-20", "w-48", "w-44"],
      ["w-28", "w-64", "w-10"],
    ],
  },
  {
    title: "w-36",
    rows: [
      ["w-32", "w-52", "w-44"],
      ["w-24", "w-40", "w-10"],
    ],
  },
];

const NAV_WIDTHS = ["w-16", "w-20", "w-24", "w-14", "w-28", "w-20"];

export function SettingsSectionSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Chargement des paramètres"
      className="flex flex-col gap-8"
    >
      {CARDS.map((card, i) => (
        <section
          // biome-ignore lint/suspicious/noArrayIndexKey: liste statique
          key={i}
          className="flex flex-col gap-3"
        >
          <div className="flex flex-col gap-1.5">
            <Skeleton className={cn("h-4 rounded-md", card.title)} />
            <Skeleton className="h-3.5 w-64 max-w-full rounded-md" />
          </div>
          <div className="divide-y overflow-hidden rounded-2xl border bg-card shadow-xs">
            {card.rows.map(([title, description, control], j) => (
              <div
                // biome-ignore lint/suspicious/noArrayIndexKey: liste statique
                key={j}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:p-5"
              >
                <div className="flex min-w-0 flex-col gap-1.5">
                  <Skeleton className={cn("h-3.5 rounded-md", title)} />
                  <Skeleton
                    className={cn("h-3.5 max-w-full rounded-md", description)}
                  />
                </div>
                <Skeleton
                  className={cn(
                    "h-9 shrink-0 rounded-xl",
                    control === "w-10" ? "h-6 w-10 rounded-full" : control,
                  )}
                />
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export function SettingsSkeleton() {
  let item = 0;
  return (
    <div className="flex min-h-full flex-col">
      <PageHeaderSkeleton />
      <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-4 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-10 md:px-6 md:py-8">
        <aside className="min-w-0">
          <div className="flex gap-1 overflow-hidden md:hidden">
            {NAV_WIDTHS.map((width, i) => (
              <Skeleton
                // biome-ignore lint/suspicious/noArrayIndexKey: liste statique
                key={i}
                className={cn("h-9 shrink-0 rounded-xl", width)}
              />
            ))}
          </div>
          <div className="hidden flex-col gap-6 md:flex">
            {SETTINGS_GROUPS.map((group) => (
              <div key={group.label} className="flex flex-col gap-1">
                <div className="px-3 pb-1">
                  <Skeleton className="h-3 w-20 rounded-md" />
                </div>
                {group.sections.map((section) => {
                  const width = NAV_WIDTHS[item++ % NAV_WIDTHS.length];
                  return (
                    <div
                      key={section.id}
                      className="flex h-9 items-center gap-2.5 px-3"
                    >
                      <Skeleton className="size-4 shrink-0 rounded-md" />
                      <Skeleton className={cn("h-3.5 rounded-md", width)} />
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </aside>
        <main className="flex min-w-0 max-w-3xl flex-col gap-8">
          <div className="flex flex-col gap-2 border-b pb-5">
            <Skeleton className="h-6 w-32 rounded-md" />
            <Skeleton className="h-3.5 w-72 max-w-full rounded-md" />
          </div>
          <SettingsSectionSkeleton />
        </main>
      </div>
    </div>
  );
}
