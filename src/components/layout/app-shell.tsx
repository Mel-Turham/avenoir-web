"use client";

import { useRouter, useSelectedLayoutSegment } from "next/navigation";
import {
  type ReactNode,
  useEffect,
  useState,
  ViewTransition,
} from "react";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { DetailSheet } from "@/components/layout/detail-sheet";
import { ShellSkeleton } from "@/components/layout/shell-skeleton";
import { Button } from "@/components/ui/button";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { RealtimeProvider } from "@/core/realtime/realtime-provider";
import { APP_ROUTES } from "@/core/config/app-routes";
import { useSession } from "@/features/auth/hooks/use-session";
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
import { MailSync } from "@/features/mail/components/mail-sync";
import { NotificationsSync } from "@/features/notifications/components/notifications-sync";
import { AccentColorSync } from "@/features/settings/components/accent-color-sync";
import { TasksSync } from "@/features/tasks/components/tasks-sync";
import { InvitationsSync } from "@/features/team/components/invitations-sync";
import { MembersSync } from "@/features/team/components/members-sync";
import { useWorkspaces } from "@/features/workspaces/hooks/use-workspaces";
import { useHydrated } from "@/hooks/use-hydrated";
import { cn } from "@/lib/utils";
import {
  AppStoreProvider,
  selectActiveWorkspace,
  useAppStore,
} from "@/store/app-store";

export function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const hydrated = useHydrated();
  const { status } = useSession();
  const {
    data: workspaces,
    isReady,
    isError,
    refetch,
    isRefetching,
  } = useWorkspaces();
  const accessToken = useAuthStore((s) => s.accessToken);

  useEffect(() => {
    if (status === "guest") router.replace(APP_ROUTES.auth.login);
  }, [status, router]);

  const authenticated = hydrated && status === "authenticated";

  if (authenticated && isError && !workspaces?.length) {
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

  if (!authenticated || !isReady || !workspaces?.length) {
    return <ShellSkeleton />;
  }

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
  const [initialWorkspaceId] = useState(activeWorkspace.id);
  const switched = activeWorkspace.id !== initialWorkspaceId;

  return (
    <SidebarProvider>
      <AppSidebar onOpenNotifications={() => setNotificationsOpen(true)} />
      <SidebarInset
        key={activeWorkspace.id}
        className={cn(
          "h-svh min-w-0 overflow-y-auto md:h-[calc(100svh-1rem)]",
          switched && "animate-tab-in",
        )}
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
      <MailSync />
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
