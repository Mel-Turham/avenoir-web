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
import type { Workspace } from "@/shared/types/workspace";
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
  const personal = workspaces.filter((w) => w.kind === "personal");
  const teams = workspaces.filter((w) => w.kind !== "personal");

  function select(id: string) {
    if (isMobile) setOpenMobile(false);
    switchWorkspace(id);
  }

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
            size={60}
            className="group-data-[collapsible=icon]:size-8! size-8! shrink-0"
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
          {personal.length > 0 && (
            <DropdownMenuGroup>
              <DropdownMenuLabel>Personnel</DropdownMenuLabel>
              {personal.map((workspace) => (
                <WorkspaceItem
                  key={workspace.id}
                  workspace={workspace}
                  subtitle="Privé, visible par vous seul"
                  active={workspace.id === activeWorkspace.id}
                  onSelect={select}
                />
              ))}
            </DropdownMenuGroup>
          )}
          {teams.length > 0 && (
            <>
              {personal.length > 0 && <DropdownMenuSeparator />}
              <DropdownMenuGroup>
                <DropdownMenuLabel>Équipes</DropdownMenuLabel>
                {teams.map((workspace) => {
                  const count = memberCountOf(workspace.id);
                  return (
                    <WorkspaceItem
                      key={workspace.id}
                      workspace={workspace}
                      subtitle={`${count} ${count > 1 ? "membres" : "membre"}`}
                      active={workspace.id === activeWorkspace.id}
                      onSelect={select}
                    />
                  );
                })}
              </DropdownMenuGroup>
            </>
          )}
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

function WorkspaceItem({
  workspace,
  subtitle,
  active,
  onSelect,
}: {
  workspace: Workspace;
  subtitle: string;
  active: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <DropdownMenuItem onClick={() => onSelect(workspace.id)}>
      <WorkspaceTile workspace={workspace} />
      <span className="grid min-w-0 flex-1 leading-tight">
        <span className="truncate font-medium">{workspace.name}</span>
        <span className="truncate text-xs text-muted-foreground">
          {subtitle}
        </span>
      </span>
      {active && <HugeiconsIcon icon={Tick02Icon} className="text-primary" />}
    </DropdownMenuItem>
  );
}
