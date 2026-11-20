"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import { type ReactNode, useState, ViewTransition } from "react";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { DetailSheet } from "@/components/layout/detail-sheet";
import { Button } from "@/components/ui/button";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { RealtimeProvider } from "@/core/realtime/realtime-provider";
import { RequireAuth } from "@/features/auth/components/auth-guards";
import { useAuthStore } from "@/features/auth/store/auth-store";
import { EventDialog } from "@/features/calendar/components/event-dialog";
import { EventsSync } from "@/features/calendar/components/events-sync";
import { CategoriesSync } from "@/features/categories/components/categories-sync";
import {
  ChatRealtime,
  ChatSync,
} from "@/features/chat/components/chat-realtime";
import { PresenceSync } from "@/features/chat/components/presence-sync";
import { NotificationPanel } from "@/features/notifications/components/notification-panel";
import { NotificationPopups } from "@/features/notifications/components/notification-popups";
import { NotificationsSync } from "@/features/notifications/components/notifications-sync";
import { AccentColorSync } from "@/features/settings/components/accent-color-sync";
import { TasksSync } from "@/features/tasks/components/tasks-sync";
import { InvitationsSync } from "@/features/team/components/invitations-sync";
import { MembersSync } from "@/features/team/components/members-sync";
import { useWorkspaces } from "@/features/workspaces/hooks/use-workspaces";
import { useHydrated } from "@/hooks/use-hydrated";
import {
  AppStoreProvider,
  selectActiveWorkspace,
  useAppStore,
} from "@/store/app-store";

export function AppShell({ children }: { children: ReactNode }) {
  const hydrated = useHydrated();

  if (!hydrated) return <ShellSkeleton />;

  return (
    <RequireAuth fallback={<ShellSkeleton />}>
      <WorkspacesGate>{children}</WorkspacesGate>
    </RequireAuth>
  );
}

function WorkspacesGate({ children }: { children: ReactNode }) {
  const {
    data: workspaces,
    isReady,
    isError,
    refetch,
    isRefetching,
  } = useWorkspaces();
  const accessToken = useAuthStore((s) => s.accessToken);

  if (isError && !workspaces?.length) {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-4 p-6 text-center">
        <div>
          <p className="text-base font-semibold">
            Impossible de charger vos espaces de travail
          </p>
          <p className="text-sm text-muted-foreground">
            Vérifiez votre connexion puis réessayez.
          </p>
        </div>
        <Button
          className="h-10 min-w-32"
          loading={isRefetching}
          onClick={() => refetch()}
        >
          Réessayer
        </Button>
      </div>
    );
  }

  if (!isReady || !workspaces?.length) return <ShellSkeleton />;

  return (
    <AppStoreProvider workspaces={workspaces}>
      <RealtimeProvider token={accessToken}>
        <ShellContent>{children}</ShellContent>
      </RealtimeProvider>
    </AppStoreProvider>
  );
}

function ShellContent({ children }: { children: ReactNode }) {
  const activeWorkspace = useAppStore(selectActiveWorkspace);
  const segment = useSelectedLayoutSegment();
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  return (
    <SidebarProvider>
      <AppSidebar onOpenNotifications={() => setNotificationsOpen(true)} />
      <SidebarInset
        key={activeWorkspace.id}
        className="h-svh min-w-0 animate-tab-in overflow-y-auto md:h-[calc(100svh-1rem)]"
      >
        <ViewTransition
          key={segment}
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
      <CategoriesSync />
      <MembersSync />
      <TasksSync />
      <ChatSync />
      <ChatRealtime />
      <PresenceSync />
      <NotificationsSync />
      <EventsSync />
      <InvitationsSync />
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
