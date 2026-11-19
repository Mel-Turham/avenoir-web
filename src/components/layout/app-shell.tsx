"use client";

import { usePathname } from "next/navigation";
import { type ReactNode, useState, ViewTransition } from "react";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { DetailSheet } from "@/components/layout/detail-sheet";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { EventDialog } from "@/features/calendar/components/event-dialog";
import { NotificationPanel } from "@/features/notifications/components/notification-panel";
import { NotificationPopups } from "@/features/notifications/components/notification-popups";
import { AccentColorSync } from "@/features/settings/components/accent-color-sync";
import { useHydrated } from "@/hooks/use-hydrated";
import { AppStoreProvider, useAppStore } from "@/store/app-store";

export function AppShell({ children }: { children: ReactNode }) {
  const hydrated = useHydrated();

  if (!hydrated) return <ShellSkeleton />;

  return (
    <AppStoreProvider>
      <ShellContent>{children}</ShellContent>
    </AppStoreProvider>
  );
}

function ShellContent({ children }: { children: ReactNode }) {
  const { activeWorkspace } = useAppStore();
  const pathname = usePathname();
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  return (
    <SidebarProvider>
      <AppSidebar onOpenNotifications={() => setNotificationsOpen(true)} />
      <SidebarInset
        key={activeWorkspace.id}
        className="h-svh min-w-0 animate-tab-in overflow-y-auto md:h-[calc(100svh-1rem)]"
      >
        <ViewTransition
          key={pathname}
          default="none"
          enter="auto"
          exit="auto"
          update="none"
        >
          {children}
        </ViewTransition>
      </SidebarInset>
      <EventDialog />
      <AccentColorSync />
      <DetailSheet />
      <NotificationPanel
        open={notificationsOpen}
        onOpenChange={setNotificationsOpen}
      />
      <NotificationPopups onOpenPanel={() => setNotificationsOpen(true)} />
    </SidebarProvider>
  );
}

function ShellSkeleton() {
  return (
    <div className="flex min-h-svh w-full">
      <div className="hidden w-64 shrink-0 flex-col gap-3 border-r bg-sidebar p-3 md:flex">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-8 w-full" />
        {Array.from({ length: 6 }, (_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: liste statique
          <Skeleton key={i} className="h-7 w-full" />
        ))}
      </div>
      <div className="flex flex-1 flex-col gap-4 p-6">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-full min-h-96 w-full" />
      </div>
    </div>
  );
}
