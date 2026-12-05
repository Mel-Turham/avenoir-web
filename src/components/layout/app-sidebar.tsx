"use client";

import {
  Add01Icon,
  BubbleChatIcon,
  Calendar03Icon,
  CheckListIcon,
  ComputerIcon,
  DashboardSquare01Icon,
  Logout01Icon,
  Mail01Icon,
  Moon02Icon,
  Notification03Icon,
  PaintBoardIcon,
  Settings02Icon,
  Sun03Icon,
  Tag01Icon,
  Tick02Icon,
  UnfoldMoreIcon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { type MouseEvent, useEffect } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { APP_ROUTES, withQuery } from "@/core/config/app-routes";
import { useSignOut } from "@/features/auth/hooks/use-auth-mutations";
import { CategoryDot } from "@/features/categories/components/category-dot";
import { totalUnread } from "@/features/chat/lib/chat";
import { useUnreadMailCount } from "@/features/mail/hooks/use-mail-accounts";
import { isTaskCompleted } from "@/features/tasks/lib/task-meta";
import { useReceivedInvitations } from "@/features/team/hooks/use-invitations";
import { CurrentUserAvatar } from "@/features/users/components/current-user-avatar";
import { useCurrentUser } from "@/features/users/hooks/use-me";
import { displayName } from "@/features/users/lib/display-name";
import { WorkspaceSwitcher } from "@/features/workspaces/components/workspace-switcher";
import { useIsPersonal } from "@/features/workspaces/hooks/use-permissions";
import { TEAM_SECTION_LABEL } from "@/features/workspaces/lib/roles";
import {
  selectCategories,
  selectConversations,
  selectTasks,
  useAppActions,
  useAppStore,
} from "@/store/app-store";

type NavBadge = "openTasks" | "unreadMessages" | "unreadMails";

type NavItem = {
  href: string;
  label: string;
  personalLabel?: string;
  icon: IconSvgElement;
  badge?: NavBadge;
  teamOnly?: boolean;
  personalOnly?: boolean;
};

const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "Espace de travail",
    items: [
      {
        href: APP_ROUTES.dashboard,
        label: "Tableau de bord",
        icon: DashboardSquare01Icon,
      },
      {
        href: APP_ROUTES.tasks,
        label: "Tâches",
        icon: CheckListIcon,
        badge: "openTasks",
      },
      { href: APP_ROUTES.calendar, label: "Calendrier", icon: Calendar03Icon },
      {
        href: APP_ROUTES.mail,
        label: "E-mails",
        icon: Mail01Icon,
        badge: "unreadMails",
        personalOnly: true,
      },
      {
        href: APP_ROUTES.chat,
        label: "Messages",
        icon: BubbleChatIcon,
        badge: "unreadMessages",
        teamOnly: true,
      },
    ],
  },
  {
    label: "Organisation",
    items: [
      { href: APP_ROUTES.categories, label: "Catégories", icon: Tag01Icon },
      {
        href: APP_ROUTES.team,
        label: TEAM_SECTION_LABEL.team,
        personalLabel: TEAM_SECTION_LABEL.personal,
        icon: UserGroupIcon,
      },
    ],
  },
];

const formatCount = (count: number) => (count > 99 ? "99+" : String(count));

const THEMES = [
  { id: "light", label: "Clair", icon: Sun03Icon },
  { id: "dark", label: "Sombre", icon: Moon02Icon },
  { id: "system", label: "Système", icon: ComputerIcon },
] as const;

export function AppSidebar({
  onOpenNotifications,
}: {
  onOpenNotifications: () => void;
}) {
  const pathname = usePathname();
  const signOut = useSignOut();
  const { openNewEvent } = useAppActions();
  const tasks = useAppStore(selectTasks);
  const categories = useAppStore(selectCategories);
  const conversations = useAppStore(selectConversations);
  const notifications = useAppStore((s) => s.notifications);
  const notifiedInvitations = new Set(
    notifications.flatMap((n) =>
      n.payload.kind === "invitation" ? [n.payload.invitationId] : [],
    ),
  );
  const receivedInvitations =
    useReceivedInvitations().data?.filter((i) => !notifiedInvitations.has(i.id))
      .length ?? 0;
  const unreadNotifications =
    notifications.filter((n) => !n.readAt && !n.archivedAt).length +
    receivedInvitations;
  const { theme, setTheme } = useTheme();
  const { isMobile, setOpenMobile } = useSidebar();
  const isPersonal = useIsPersonal();
  const unreadMails = useUnreadMailCount(isPersonal);

  useEffect(() => {
    if (pathname) setOpenMobile(false);
  }, [pathname, setOpenMobile]);

  const closeOnNavigate = (event: MouseEvent) => {
    if (!isMobile) return;
    const target = event.target as Element;
    if (target.closest("a[href]")) setOpenMobile(false);
  };
  const me = useCurrentUser();
  const badges: Record<NavBadge, number> = {
    openTasks: tasks.filter((t) => !isTaskCompleted(t)).length,
    unreadMessages: totalUnread(conversations),
    unreadMails,
  };

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Sidebar collapsible="icon" variant="inset">
      <div onClickCapture={closeOnNavigate} className="contents">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <WorkspaceSwitcher />
            </SidebarMenuItem>
          </SidebarMenu>
          <div className="mt-1 flex items-center gap-2 group-data-[collapsible=icon]:flex-col">
            <SidebarMenuButton
              variant="outline"
              tooltip="Nouvel événement"
              onClick={() => {
                if (isMobile) setOpenMobile(false);
                openNewEvent();
              }}
              className="h-9 flex-1 justify-center items-center font-medium group-data-[collapsible=icon]:flex-none"
            >
              <HugeiconsIcon icon={Add01Icon} />
              <span className="group-data-[collapsible=icon]:hidden">
                Nouvel événement
              </span>
            </SidebarMenuButton>
            <SidebarMenuButton
              variant="outline"
              tooltip={
                unreadNotifications > 0
                  ? `Notifications (${unreadNotifications} non lues)`
                  : "Notifications"
              }
              aria-label={
                unreadNotifications > 0
                  ? `Notifications, ${unreadNotifications} non lues`
                  : "Notifications"
              }
              onClick={() => {
                if (isMobile) setOpenMobile(false);
                onOpenNotifications();
              }}
              className="relative size-9 shrink-0 justify-center overflow-visible p-0! group-data-[collapsible=icon]:size-8!"
            >
              <HugeiconsIcon icon={Notification03Icon} />
              {unreadNotifications > 0 && (
                <span className="pointer-events-none absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-system-red px-1 text-[10px] leading-none font-semibold text-white tabular-nums ring-2 ring-sidebar">
                  {formatCount(unreadNotifications)}
                </span>
              )}
            </SidebarMenuButton>
          </div>
        </SidebarHeader>

        <SidebarContent>
          {NAV_GROUPS.map((group) => (
            <SidebarGroup key={group.label}>
              <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.items.map((item) => {
                    if (isPersonal && item.teamOnly) return null;
                    if (!isPersonal && item.personalOnly) return null;
                    const count = item.badge ? badges[item.badge] : 0;
                    const label =
                      isPersonal && item.personalLabel
                        ? item.personalLabel
                        : item.label;
                    return (
                      <SidebarMenuItem key={item.href}>
                        <SidebarMenuButton
                          isActive={isActive(item.href)}
                          tooltip={label}
                          render={<Link href={item.href} />}
                        >
                          <HugeiconsIcon icon={item.icon} />
                          <span>{label}</span>
                        </SidebarMenuButton>
                        {count > 0 && (
                          <SidebarMenuBadge
                            className={
                              item.badge === "unreadMessages"
                                ? "bg-system-red text-white!"
                                : "bg-sidebar-accent text-muted-foreground"
                            }
                          >
                            {formatCount(count)}
                          </SidebarMenuBadge>
                        )}
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}

          {categories.length > 0 && (
            <SidebarGroup className="group-data-[collapsible=icon]:hidden">
              <SidebarGroupLabel>Mes catégories</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {categories.map((category) => (
                    <SidebarMenuItem key={category.id}>
                      <SidebarMenuButton
                        size="sm"
                        render={
                          <Link
                            href={withQuery(APP_ROUTES.calendar, {
                              category: category.id,
                            })}
                          />
                        }
                      >
                        <CategoryDot color={category.color} />
                        <span>{category.name}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          )}
        </SidebarContent>

        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={isActive(APP_ROUTES.settings)}
                tooltip="Paramètres"
                render={<Link href={APP_ROUTES.settings} />}
              >
                <HugeiconsIcon icon={Settings02Icon} />
                <span>Paramètres</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            {me && (
              <SidebarMenuItem className="bg-card rounded-2xl hover:bg-transparent">
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <SidebarMenuButton
                        size="lg"
                        className="data-popup-open:bg-sidebar-accent data-popup-open:text-sidebar-accent-foreground"
                      />
                    }
                  >
                    <CurrentUserAvatar user={me} />
                    <div className="grid flex-1 text-left text-sm leading-tight">
                      <span className="truncate font-medium">
                        {displayName(me)}
                      </span>
                      <span className="truncate text-xs text-muted-foreground">
                        {me.email}
                      </span>
                    </div>
                    <HugeiconsIcon icon={UnfoldMoreIcon} className="ml-auto" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    side="top"
                    align="start"
                    className="w-64"
                  >
                    <DropdownMenuGroup>
                      <DropdownMenuLabel className="flex items-center gap-2.5 px-1.5 py-1.5">
                        <CurrentUserAvatar user={me} />
                        <span className="grid min-w-0 leading-tight">
                          <span className="truncate text-sm font-medium text-foreground">
                            {displayName(me)}
                          </span>
                          <span className="truncate text-xs font-normal text-muted-foreground">
                            {me.email}
                          </span>
                        </span>
                      </DropdownMenuLabel>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      render={<Link href={APP_ROUTES.settings} />}
                    >
                      <HugeiconsIcon icon={Settings02Icon} />
                      Paramètres
                    </DropdownMenuItem>
                    <DropdownMenuSub>
                      <DropdownMenuSubTrigger>
                        <HugeiconsIcon icon={PaintBoardIcon} />
                        Apparence
                      </DropdownMenuSubTrigger>
                      <DropdownMenuSubContent className="w-44">
                        {THEMES.map(({ id, label, icon: Icon }) => (
                          <DropdownMenuItem
                            key={id}
                            onClick={() => setTheme(id)}
                          >
                            <HugeiconsIcon icon={Icon} />
                            <span className="flex-1">{label}</span>
                            {theme === id && (
                              <HugeiconsIcon
                                icon={Tick02Icon}
                                className="text-primary"
                              />
                            )}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuSubContent>
                    </DropdownMenuSub>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      variant="destructive"
                      disabled={signOut.isPending}
                      onClick={() => signOut.mutate()}
                    >
                      <HugeiconsIcon icon={Logout01Icon} />
                      Se déconnecter
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </SidebarMenuItem>
            )}
          </SidebarMenu>
        </SidebarFooter>
      </div>
      <SidebarRail />
    </Sidebar>
  );
}
