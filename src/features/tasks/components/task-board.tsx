"use client";

import { AutoScroller } from "@dnd-kit/dom";
import { DragDropProvider, DragOverlay } from "@dnd-kit/react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { BoardColumn } from "@/features/tasks/components/board-column";
import { LiftedCard } from "@/features/tasks/components/lifted-card";
import { TaskCardView } from "@/features/tasks/components/task-card-view";
import { STATUS_ORDER } from "@/features/tasks/lib/task-meta";
import { type Point, useTaskDrag } from "@/features/tasks/lib/use-task-drag";
import type { Task, TaskStatus } from "@/features/tasks/types";
import { DRAG_SENSORS } from "@/lib/dnd";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

type EdgeDirection = -1 | 0 | 1;

const EDGE_DWELL = 220;
const EDGE_ZONE_MAX = 64;
const EDGE_ZONE_RATIO = 0.16;
const LOCK_RADIUS = 28;
const REALIGN_DURATION = 400;
const MOBILE_QUERY = "(max-width: 767px)";

type TaskBoardProps = {
  byStatus: (status: TaskStatus) => Task[];
  emptyLabel: string;
  onEdit: (task: Task) => void;
};

export function TaskBoard({ byStatus, emptyLabel, onEdit }: TaskBoardProps) {
  const { tasks } = useAppStore();
  const [edgeDir, setEdgeDir] = useState<EdgeDirection>(0);
  const [snapping, setSnapping] = useState(true);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef<Point | null>(null);
  const edgeRef = useRef<{ dir: EdgeDirection; timer: number | null }>({
    dir: 0,
    timer: null,
  });
  const lockRef = useRef<{ status: TaskStatus; at: Point } | null>(null);
  const snapTimerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (edgeRef.current.timer) window.clearTimeout(edgeRef.current.timer);
      if (snapTimerRef.current) window.clearTimeout(snapTimerRef.current);
    },
    [],
  );

  const columnOffsets = () => {
    const scroller = scrollerRef.current;
    if (!scroller) return [];
    const base = scroller.getBoundingClientRect().left - scroller.scrollLeft;
    return Array.from(
      scroller.querySelectorAll<HTMLElement>("[data-column-status]"),
    ).map((element) => ({
      status: element.dataset.columnStatus as TaskStatus,
      left: element.getBoundingClientRect().left - base,
    }));
  };

  const nearestColumn = (
    offsets: { status: TaskStatus; left: number }[],
    left: number,
  ) =>
    offsets.reduce(
      (best, item, index) =>
        Math.abs(item.left - left) < Math.abs(offsets[best].left - left)
          ? index
          : best,
      0,
    );

  const pageBoard = (dir: EdgeDirection) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const offsets = columnOffsets();
    if (offsets.length === 0) return;
    const current = nearestColumn(offsets, scroller.scrollLeft);
    const target =
      offsets[Math.min(offsets.length - 1, Math.max(0, current + dir))];
    if (!target || Math.abs(target.left - scroller.scrollLeft) < 1) return;
    scroller.scrollTo({ left: target.left, behavior: "smooth" });
    const pointer = pointerRef.current;
    lockRef.current = pointer ? { status: target.status, at: pointer } : null;
  };

  const clearEdge = () => {
    if (edgeRef.current.timer) window.clearTimeout(edgeRef.current.timer);
    edgeRef.current = { dir: 0, timer: null };
    setEdgeDir((dir) => (dir === 0 ? dir : 0));
  };

  const armEdge = (dir: EdgeDirection) => {
    if (edgeRef.current.dir === dir) return;
    if (edgeRef.current.timer) window.clearTimeout(edgeRef.current.timer);
    edgeRef.current = {
      dir,
      timer: window.setTimeout(() => {
        edgeRef.current.timer = null;
        pageBoard(dir);
      }, EDGE_DWELL),
    };
    setEdgeDir(dir);
  };

  const updateEdge = (pointer: Point, hit: Element | null) => {
    const scroller = scrollerRef.current;
    if (
      !scroller ||
      !hit ||
      !scroller.contains(hit) ||
      scroller.scrollWidth <= scroller.clientWidth + 1
    ) {
      clearEdge();
      return;
    }
    const rect = scroller.getBoundingClientRect();
    const zone = Math.min(EDGE_ZONE_MAX, rect.width * EDGE_ZONE_RATIO);
    const canRight =
      scroller.scrollLeft + scroller.clientWidth < scroller.scrollWidth - 1;
    const canLeft = scroller.scrollLeft > 1;
    if (canRight && pointer.x >= rect.right - zone) armEdge(1);
    else if (canLeft && pointer.x <= rect.left + zone) armEdge(-1);
    else clearEdge();
  };

  const realignColumns = () => {
    const scroller = scrollerRef.current;
    if (snapTimerRef.current) window.clearTimeout(snapTimerRef.current);
    if (!scroller || !window.matchMedia(MOBILE_QUERY).matches) {
      setSnapping(true);
      return;
    }
    const offsets = columnOffsets();
    if (offsets.length === 0) {
      setSnapping(true);
      return;
    }
    const target = offsets[nearestColumn(offsets, scroller.scrollLeft)];
    if (Math.abs(target.left - scroller.scrollLeft) < 1) {
      setSnapping(true);
      return;
    }
    scroller.scrollTo({ left: target.left, behavior: "smooth" });
    snapTimerRef.current = window.setTimeout(() => {
      snapTimerRef.current = null;
      setSnapping(true);
    }, REALIGN_DURATION);
  };

  const drag = useTaskDrag({
    resolveColumn: (pointer, hit) => {
      pointerRef.current = pointer;
      updateEdge(pointer, hit);
      const lock = lockRef.current;
      if (
        lock &&
        Math.hypot(pointer.x - lock.at.x, pointer.y - lock.at.y) > LOCK_RADIUS
      ) {
        lockRef.current = null;
      }
      const lockedStatus = lockRef.current?.status;
      return lockedStatus
        ? scrollerRef.current?.querySelector(
            `[data-column-status="${lockedStatus}"]`,
          )
        : hit?.closest("[data-column-status]");
    },
    onStart: (pointer) => {
      if (snapTimerRef.current) window.clearTimeout(snapTimerRef.current);
      pointerRef.current = pointer;
      lockRef.current = null;
      setSnapping(false);
    },
    onDrop: clearEdge,
    onFinish: () => {
      clearEdge();
      lockRef.current = null;
      realignColumns();
    },
  });

  return (
    <DragDropProvider
      sensors={DRAG_SENSORS}
      plugins={(defaults) => [
        ...defaults.filter((plugin) => plugin !== AutoScroller),
        AutoScroller.configure({ threshold: { x: 0, y: 0.2 } }),
      ]}
      {...drag.dragProps}
    >
      <div className="relative flex min-w-0 flex-1">
        <motion.div
          ref={scrollerRef}
          layoutScroll
          className={cn(
            "flex min-w-0 flex-1 snap-x snap-mandatory gap-4 overflow-x-auto p-4 md:snap-none md:px-6",
            !snapping && "snap-none",
          )}
        >
          {STATUS_ORDER.map((status) => (
            <BoardColumn
              key={status}
              status={status}
              tasks={byStatus(status)}
              activeId={drag.activeId}
              activeTask={drag.activeTask}
              placement={drag.placement}
              settledId={drag.settledId}
              emptyLabel={emptyLabel}
              onEdit={onEdit}
            />
          ))}
        </motion.div>
        {(["left", "right"] as const).map((side) => (
          <div
            key={side}
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-y-0 z-20 w-16 to-transparent transition-opacity duration-150",
              side === "left"
                ? "left-0 bg-linear-to-r from-foreground/10"
                : "right-0 bg-linear-to-l from-foreground/10",
              edgeDir === (side === "left" ? -1 : 1)
                ? "opacity-100"
                : "opacity-0",
            )}
          />
        ))}
      </div>

      <DragOverlay
        dropAnimation={drag.dropAnimation}
        className="pointer-events-none z-50"
      >
        {(source) => {
          const task = tasks.find((item) => item.id === String(source.id));
          return task ? (
            <LiftedCard dropping={drag.dropping}>
              <TaskCardView task={task} lifted />
            </LiftedCard>
          ) : null;
        }}
      </DragOverlay>
    </DragDropProvider>
  );
}
