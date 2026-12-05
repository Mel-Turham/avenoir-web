"use client";

import {
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { ReactElement } from "react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { AccountSwitcher } from "@/features/mail/components/mail-accounts";
import { folderIcon } from "@/features/mail/lib/mail";
import { useMailUiStore } from "@/features/mail/store/mail-ui-store";
import type { MailFolder } from "@/features/mail/types";
import { cn } from "@/lib/utils";

export type FolderCount = { folder: MailFolder; count: number };

export function MailFolders({
  folders,
  activeId,
  onSelect,
}: {
  folders: FolderCount[];
  activeId: string;
  onSelect: (id: string) => void;
}) {
  const collapsed = useMailUiStore((s) => s.foldersCollapsed);
  const toggleFolders = useMailUiStore((s) => s.toggleFolders);
  const system = folders.filter((f) => f.folder.role);
  const custom = folders.filter((f) => !f.folder.role);

  return (
    <nav
      aria-label="Dossiers"
      data-collapsed={collapsed || undefined}
      className={cn(
        "hidden shrink-0 flex-col gap-4 transition-[width] duration-200 ease-apple lg:flex",
        collapsed ? "w-10" : "w-56",
      )}
    >
      <Hint
        label={collapsed ? "Afficher les dossiers" : "Réduire les dossiers"}
        side={collapsed ? "right" : "bottom"}
      >
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={toggleFolders}
          aria-label={
            collapsed ? "Afficher les dossiers" : "Réduire les dossiers"
          }
          aria-expanded={!collapsed}
          className={cn(
            "text-muted-foreground",
            collapsed ? "mx-auto" : "mr-1 ml-auto",
          )}
        >
          <HugeiconsIcon
            icon={collapsed ? PanelLeftOpenIcon : PanelLeftCloseIcon}
          />
        </Button>
      </Hint>
      <FolderGroup
        items={system}
        activeId={activeId}
        collapsed={collapsed}
        onSelect={onSelect}
      />
      {custom.length > 0 && (
        <FolderGroup
          title="Dossiers"
          items={custom}
          activeId={activeId}
          collapsed={collapsed}
          onSelect={onSelect}
        />
      )}
      <div className={cn("mt-auto", collapsed && "flex justify-center")}>
        <AccountSwitcher collapsed={collapsed} />
      </div>
    </nav>
  );
}

function Hint({
  label,
  side = "right",
  children,
}: {
  label: string;
  side?: "right" | "bottom";
  children: ReactElement;
}) {
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipContent side={side}>{label}</TooltipContent>
    </Tooltip>
  );
}

function FolderGroup({
  title,
  items,
  activeId,
  collapsed,
  onSelect,
}: {
  title?: string;
  items: FolderCount[];
  activeId: string;
  collapsed: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      {title &&
        (collapsed ? (
          <span className="mx-auto mb-1 h-px w-5 bg-border" />
        ) : (
          <span className="px-2.5 pb-1 text-xs font-medium text-muted-foreground">
            {title}
          </span>
        ))}
      {items.map(({ folder, count }) => {
        const active = folder.id === activeId;
        const inbox = folder.role === "inbox";

        if (collapsed) {
          return (
            <Hint
              key={folder.id}
              label={count > 0 ? `${folder.name} · ${count}` : folder.name}
            >
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onSelect(folder.id)}
                aria-label={folder.name}
                aria-current={active || undefined}
                className={cn(
                  "relative mx-auto text-muted-foreground",
                  active && "bg-muted text-foreground hover:bg-muted",
                )}
              >
                <HugeiconsIcon icon={folderIcon(folder)} />
                {count > 0 && (
                  <span
                    aria-hidden
                    className={cn(
                      "absolute top-1.5 right-1.5 size-2 rounded-full ring-2 ring-background",
                      inbox ? "bg-primary" : "bg-muted-foreground",
                    )}
                  />
                )}
              </Button>
            </Hint>
          );
        }

        return (
          <Button
            key={folder.id}
            variant="ghost"
            onClick={() => onSelect(folder.id)}
            aria-current={active || undefined}
            className={cn(
              "h-9 justify-start gap-2.5 px-2.5 font-normal text-muted-foreground",
              active && "bg-muted font-medium text-foreground hover:bg-muted",
            )}
          >
            <HugeiconsIcon icon={folderIcon(folder)} />
            <span className="min-w-0 flex-1 truncate text-left">
              {folder.name}
            </span>
            {count > 0 && (
              <span
                className={cn(
                  "text-xs tabular-nums",
                  inbox
                    ? "font-semibold text-primary"
                    : "text-muted-foreground",
                )}
              >
                {count}
              </span>
            )}
          </Button>
        );
      })}
    </div>
  );
}
