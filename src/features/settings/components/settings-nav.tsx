"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { useRouter, useSelectedLayoutSegment } from "next/navigation";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DEFAULT_SETTINGS_SECTION,
  isSettingsSection,
  type SettingsSection,
  settingsRoute,
} from "@/core/config/app-routes";
import {
  SETTINGS_GROUPS,
  SETTINGS_SECTION_LIST,
} from "@/features/settings/lib/settings-sections";
import { cn } from "@/lib/utils";

export function SettingsNav() {
  const router = useRouter();
  const segment = useSelectedLayoutSegment() ?? "";
  const current = isSettingsSection(segment)
    ? segment
    : DEFAULT_SETTINGS_SECTION;

  return (
    <nav aria-label="Sections des paramètres" className="min-w-0">
      <Tabs
        value={current}
        onValueChange={(value) =>
          router.push(settingsRoute(value as SettingsSection))
        }
        className="md:hidden"
      >
        <div className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none]">
          <TabsList className="w-max">
            {SETTINGS_SECTION_LIST.map((section) => (
              <TabsTrigger
                key={section.id}
                value={section.id}
                className="flex-none px-3"
              >
                <HugeiconsIcon icon={section.icon} />
                {section.tabLabel ?? section.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
      </Tabs>

      <div className="hidden flex-col gap-6 md:flex">
        {SETTINGS_GROUPS.map((group) => (
          <div key={group.label} className="flex flex-col gap-1">
            <p className="px-3 pb-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {group.label}
            </p>
            {group.sections.map((section) => {
              const active = section.id === current;
              return (
                <Link
                  key={section.id}
                  href={settingsRoute(section.id)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-9 items-center gap-2.5 rounded-xl px-3 text-sm transition-colors duration-150 ease-apple hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                    active
                      ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                      : "text-muted-foreground",
                  )}
                >
                  <HugeiconsIcon icon={section.icon} className="size-4" />
                  {section.label}
                </Link>
              );
            })}
          </div>
        ))}
      </div>
    </nav>
  );
}
