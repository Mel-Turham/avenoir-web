"use client";

import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerClose, DrawerContent } from "@/components/ui/drawer";
import { EventDetails } from "@/features/calendar/components/event-details";
import { TaskDetails } from "@/features/tasks/components/task-details";
import { MemberDetails } from "@/features/team/components/member-details";
import {
  type DetailTarget,
  useAppActions,
  useAppStore,
} from "@/store/app-store";

export function DetailSheet() {
  const { closeDetail } = useAppActions();
  const detail = useAppStore((s) => s.detail);
  const [target, setTarget] = useState<DetailTarget | null>(detail);
  if (detail && detail !== target) setTarget(detail);

  return (
    <Drawer
      open={detail !== null}
      onOpenChange={(open) => !open && closeDetail()}
      swipeDirection="right"
    >
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:calc(100%-1rem)] data-[swipe-axis=x]:sm:[--drawer-content-width:28rem]">
        <DrawerClose
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              className="absolute top-4 right-4 z-10 bg-secondary"
            />
          }
        >
          <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} />
          <span className="sr-only">Fermer</span>
        </DrawerClose>
        {target?.type === "event" && (
          <EventDetails key={target.id} id={target.id} />
        )}
        {target?.type === "task" && (
          <TaskDetails key={target.id} id={target.id} />
        )}
        {target?.type === "member" && (
          <MemberDetails key={target.id} id={target.id} />
        )}
      </DrawerContent>
    </Drawer>
  );
}
