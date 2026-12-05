import { PageHeaderSkeleton } from "@/components/layout/page-header-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const CONVERSATIONS = [
  ["w-24", "w-40"],
  ["w-32", "w-28"],
  ["w-20", "w-44"],
  ["w-28", "w-32"],
  ["w-36", "w-24"],
  ["w-24", "w-36"],
];

const BUBBLES: { mine: boolean; lines: string[] }[] = [
  { mine: false, lines: ["w-48", "w-32"] },
  { mine: false, lines: ["w-40"] },
  { mine: true, lines: ["w-56", "w-36"] },
  { mine: false, lines: ["w-44"] },
  { mine: true, lines: ["w-32"] },
  { mine: true, lines: ["w-52", "w-48", "w-24"] },
  { mine: false, lines: ["w-36"] },
];

export function ConversationListSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Chargement des discussions"
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="flex flex-col gap-3 p-3">
        <div className="flex items-center gap-2">
          <Skeleton className="h-9 flex-1 rounded-xl" />
          <Skeleton className="size-9 shrink-0 rounded-xl" />
        </div>
        <Skeleton className="h-9 w-full rounded-xl" />
      </div>
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-2 pb-2">
        <div className="px-3 py-1.5">
          <Skeleton className="h-3 w-16 rounded-md" />
        </div>
        <ul className="flex flex-col gap-0.5">
          {CONVERSATIONS.map(([title, preview], i) => (
            <li
              // biome-ignore lint/suspicious/noArrayIndexKey: liste statique
              key={i}
              className="flex items-center gap-3 px-2.5 py-2.5"
            >
              <Skeleton className="size-10 shrink-0 rounded-full" />
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className="flex items-center gap-2">
                  <Skeleton className={cn("h-3.5 rounded-md", title)} />
                  <Skeleton className="ml-auto h-3 w-8 rounded-md" />
                </div>
                <Skeleton
                  className={cn("h-3 max-w-full rounded-md", preview)}
                />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function MessagesSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Chargement des messages"
      className="flex flex-1 flex-col justify-end gap-2"
    >
      <div className="flex justify-center py-1">
        <Skeleton className="h-6 w-24 rounded-lg" />
      </div>
      {BUBBLES.map((bubble, i) => (
        <div
          // biome-ignore lint/suspicious/noArrayIndexKey: liste statique
          key={i}
          className={cn("flex", bubble.mine ? "justify-end" : "justify-start")}
        >
          <div
            className={cn(
              "flex max-w-[85%] flex-col gap-1.5 rounded-2xl bg-card px-3 py-2.5 shadow-[0_1px_0.5px_rgb(0_0_0/0.13)] sm:max-w-[70%] lg:max-w-[60%]",
              bubble.mine ? "rounded-tr-none" : "rounded-tl-none",
            )}
          >
            {bubble.lines.map((width, j) => (
              <Skeleton
                // biome-ignore lint/suspicious/noArrayIndexKey: liste statique
                key={j}
                className={cn("h-3 max-w-full rounded-md", width)}
              />
            ))}
            <Skeleton className="ml-auto h-2.5 w-8 rounded-md" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ChatSkeleton() {
  return (
    <div className="flex h-full flex-col">
      <PageHeaderSkeleton />
      <div className="flex min-h-0 flex-1 gap-3 p-2 md:p-4">
        <aside className="flex min-h-0 w-full flex-col overflow-hidden surface-card md:w-80 md:shrink-0">
          <ConversationListSkeleton />
        </aside>
        <div className="hidden min-h-0 min-w-0 flex-1 overflow-hidden surface-card md:block">
          <div className="h-full bg-muted/30" />
        </div>
      </div>
    </div>
  );
}
