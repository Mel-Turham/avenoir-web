"use client";

import {
  Add01Icon,
  BubbleChatIcon,
  Calendar03Icon,
  CheckListIcon,
  ComputerIcon,
  DashboardSquare01Icon,
  Logout01Icon,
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
import { HugeiconsIcon } from "@hugeicons/react";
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
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar";
import { CategoryDot } from "@/features/categories/components/category-dot";
import { totalUnread } from "@/features/chat/lib/chat";
import { isTaskCompleted } from "@/features/tasks/lib/task-meta";
import { MemberAvatar } from "@/features/team/components/member-avatar";
import { CURRENT_USER_ID } from "@/features/team/mock";
import { WorkspaceSwitcher } from "@/features/workspaces/components/workspace-switcher";
import { useAppStore } from "@/store/app-store";

const NAV_MAIN = [
  { href: "/dashboard", label: "Tableau de bord", icon: DashboardSquare01Icon },
  { href: "/calendar", label: "Calendrier", icon: Calendar03Icon },
  { href: "/tasks", label: "Tâches", icon: CheckListIcon },
  { href: "/chat", label: "Messages", icon: BubbleChatIcon },
];

const NAV_ORGANIZE = [
  { href: "/categories", label: "Catégories", icon: Tag01Icon },
  { href: "/team", label: "Équipe", icon: UserGroupIcon },
];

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
  const {
    tasks,
    categories,
    messages,
    notifications,
    openNewEvent,
    getMember,
  } = useAppStore();
  const unreadNotifications = notifications.filter(
    (n) => !n.readAt && !n.archivedAt,
  ).length;
  const { theme, setTheme } = useTheme();
  const { isMobile, setOpenMobile } = useSidebar();

  useEffect(() => {
    if (pathname) setOpenMobile(false);
  }, [pathname, setOpenMobile]);

  const closeOnNavigate = (event: MouseEvent) => {
    if (!isMobile) return;
    const target = event.target as Element;
    if (target.closest("a[href]")) setOpenMobile(false);
  };
  const me = getMember(CURRENT_USER_ID);
  const openTasks = tasks.filter((t) => !isTaskCompleted(t)).length;
  const unreadMessages = totalUnread(messages);

  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === href : pathname.startsWith(href);

  return (
    <Sidebar collapsible="icon" variant="inset">
      <div onClickCapture={closeOnNavigate} className="contents">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <WorkspaceSwitcher />
          </SidebarMenuItem>

          <SidebarMenuItem>
            <SidebarMenuButton
              variant="outline"
              tooltip="Nouvel événement"
              onClick={() => {
                if (isMobile) setOpenMobile(false);
                openNewEvent();
              }}
              className="mt-2"
            >
              <HugeiconsIcon icon={Add01Icon} />
              <span>Nouvel événement</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarSeparator className="mx-auto mt-3" />
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Général</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  tooltip="Notifications"
                  onClick={() => {
                    if (isMobile) setOpenMobile(false);
                    onOpenNotifications();
                  }}
                >
                  <HugeiconsIcon icon={Notification03Icon} />
                  <span>Notifications</span>
                </SidebarMenuButton>
                {unreadNotifications > 0 && (
                  <SidebarMenuBadge className="bg-system-red text-white!">
                    {unreadNotifications > 99 ? "+99" : unreadNotifications}
                  </SidebarMenuBadge>
                )}
              </SidebarMenuItem>
              {NAV_MAIN.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    isActive={isActive(item.href)}
                    tooltip={item.label}
                    render={<Link href={item.href} />}
                  >
                    <HugeiconsIcon icon={item.icon} />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                  {item.href === "/tasks" && openTasks > 0 && (
                    <SidebarMenuBadge className="bg-primary text-white!">
                      {openTasks > 99 ? "+99" : openTasks}
                    </SidebarMenuBadge>
                  )}
                  {item.href === "/chat" && unreadMessages > 0 && (
                    <SidebarMenuBadge className="bg-system-red text-white!">
                      {unreadMessages > 99 ? "+99" : unreadMessages}
                    </SidebarMenuBadge>
                  )}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
          <SidebarSeparator className="mx-auto mt-3" />
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Organisation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_ORGANIZE.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    isActive={isActive(item.href)}
                    tooltip={item.label}
                    render={<Link href={item.href} />}
                  >
                    <HugeiconsIcon icon={item.icon} />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
          <SidebarSeparator className="mx-auto mt-3" />
        </SidebarGroup>

        <SidebarGroup className="group-data-[collapsible=icon]:hidden">
          <SidebarGroupLabel>Mes catégories</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {categories.map((category) => (
                <SidebarMenuItem key={category.id}>
                  <SidebarMenuButton
                    size="sm"
                    render={<Link href={`/calendar?category=${category.id}`} />}
                  >
                    <CategoryDot color={category.color} />
                    <span>{category.name}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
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
                  <MemberAvatar member={me} />
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-medium">{me.name}</span>
                    <span className="truncate text-xs text-muted-foreground">
                      {me.email}
                    </span>
                  </div>
                  <HugeiconsIcon icon={UnfoldMoreIcon} className="ml-auto" />
                </DropdownMenuTrigger>
                <DropdownMenuContent side="top" align="start" className="w-64">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="flex items-center gap-2.5 px-1.5 py-1.5">
                      <MemberAvatar member={me} />
                      <span className="grid min-w-0 leading-tight">
                        <span className="truncate text-sm font-medium text-foreground">
                          {me.name}
                        </span>
                        <span className="truncate text-xs font-normal text-muted-foreground">
                          {me.email}
                        </span>
                      </span>
                    </DropdownMenuLabel>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem render={<Link href="/settings" />}>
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
                        <DropdownMenuItem key={id} onClick={() => setTheme(id)}>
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
                    render={<Link href="/login" />}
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
