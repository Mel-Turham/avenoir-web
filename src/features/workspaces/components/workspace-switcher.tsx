"use client";

import {
  Add01Icon,
  Settings02Icon,
  Tick02Icon,
  UnfoldMoreIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { useState } from "react";
import { Logo } from "@/components/brand/logo";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarMenuButton, useSidebar } from "@/components/ui/sidebar";
import { settingsRoute } from "@/core/config/app-routes";
import { WorkspaceDialog } from "@/features/workspaces/components/workspace-dialog";
import { WorkspaceTile } from "@/features/workspaces/components/workspace-tile";
import {
  selectActiveWorkspace,
  useAppActions,
  useAppStore,
  useMemberCountOf,
} from "@/store/app-store";

export function WorkspaceSwitcher() {
  const { switchWorkspace } = useAppActions();
  const workspaces = useAppStore((s) => s.workspaces);
  const activeWorkspace = useAppStore(selectActiveWorkspace);
  const memberCountOf = useMemberCountOf();
  const { isMobile, state, setOpenMobile } = useSidebar();
  const [creating, setCreating] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <SidebarMenuButton
              size="lg"
              className="items-center data-popup-open:bg-sidebar-accent"
            />
          }
        >
          <Logo
            size={38}
            priority
            className="group-data-[collapsible=icon]:size-8!"
          />
          <span className="grid min-w-0 flex-1 text-left leading-tight">
            <span className="truncate text-base font-semibold">Avenoir</span>
            <span className="truncate text-xs text-muted-foreground">
              {activeWorkspace.name}
            </span>
          </span>
          <HugeiconsIcon icon={UnfoldMoreIcon} className="ml-auto" />
        </DropdownMenuTrigger>
        <DropdownMenuContent
          side={state === "collapsed" && !isMobile ? "right" : "bottom"}
          align="start"
          className="w-72"
        >
          <DropdownMenuGroup>
            <DropdownMenuLabel>Espaces de travail</DropdownMenuLabel>
            {workspaces.map((workspace) => {
              const count = memberCountOf(workspace.id);
              return (
                <DropdownMenuItem
                  key={workspace.id}
                  onClick={() => {
                    if (isMobile) setOpenMobile(false);
                    switchWorkspace(workspace.id);
                  }}
                >
                  <WorkspaceTile workspace={workspace} />
                  <span className="grid min-w-0 flex-1 leading-tight">
                    <span className="truncate font-medium">
                      {workspace.name}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      {count} {count > 1 ? "membres" : "membre"}
                    </span>
                  </span>
                  {workspace.id === activeWorkspace.id && (
                    <HugeiconsIcon icon={Tick02Icon} className="text-primary" />
                  )}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            render={<Link href={settingsRoute("workspace")} />}
            onClick={() => isMobile && setOpenMobile(false)}
          >
            <HugeiconsIcon icon={Settings02Icon} />
            Paramètres de l’espace
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setCreating(true)}>
            <HugeiconsIcon icon={Add01Icon} />
            Nouvel espace de travail
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <WorkspaceDialog open={creating} onOpenChange={setCreating} />
    </>
  );
}
