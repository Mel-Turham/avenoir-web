"use client";

import { AutoScroller } from "@dnd-kit/dom";
import {
  DragDropProvider,
  type DragEndEvent,
  type DragMoveEvent,
  DragOverlay,
  type DragStartEvent,
} from "@dnd-kit/react";
import { isSortable } from "@dnd-kit/react/sortable";
import { motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  BoardColumn,
  slotIndexFor,
} from "@/features/tasks/components/board-column";
import { LiftedCard } from "@/features/tasks/components/lifted-card";
import { StatusIcon } from "@/features/tasks/components/status-icon";
import { TaskCardView } from "@/features/tasks/components/task-card-view";
import { useTaskActions } from "@/features/tasks/hooks/use-task-actions";
import { columnAtPoint } from "@/features/tasks/lib/task-dnd";
import { getStatusPill } from "@/features/tasks/lib/task-meta";
import { type Point, useTaskDrag } from "@/features/tasks/lib/use-task-drag";
import type { Task, TaskStatus } from "@/features/tasks/types";
import { DRAG_OVERLAY_CLASS, DRAG_SENSORS } from "@/lib/dnd";
import { cn } from "@/lib/utils";
import { selectTaskColumns, selectTasks, useAppStore } from "@/store/app-store";

type EdgeDirection = -1 | 0 | 1;

const sortableIndex = (node: object) => {
  const { sortable } = node as { sortable?: { index?: unknown } };
  return typeof sortable?.index === "number" ? sortable.index : undefined;
};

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
  const { moveTaskColumn } = useTaskActions();
  const tasks = useAppStore(selectTasks);
  const taskColumns = useAppStore(selectTaskColumns);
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

  const updateEdge = (pointer: Point) => {
    const scroller = scrollerRef.current;
    const rect = scroller?.getBoundingClientRect();
    if (
      !scroller ||
      !rect ||
      pointer.x < rect.left ||
      pointer.x > rect.right ||
      pointer.y < rect.top ||
      pointer.y > rect.bottom ||
      scroller.scrollWidth <= scroller.clientWidth + 1
    ) {
      clearEdge();
      return;
    }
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

  // Tableaux stables : `byStatus` filtre à chaque appel, ce qui cassait la
  // mémoïsation des colonnes et re-rendait tout le board à chaque mouvement.
  const tasksByColumn = useMemo(
    () =>
      new Map(taskColumns.map((column) => [column.id, byStatus(column.id)])),
    [byStatus, taskColumns],
  );

  const drag = useTaskDrag({
    resolveColumn: (pointer) => {
      pointerRef.current = pointer;
      updateEdge(pointer);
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
        : columnAtPoint(pointer);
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

  const isColumnDrag = (
    event: DragStartEvent | DragMoveEvent | DragEndEvent,
  ) => {
    const source = event.operation.source;
    return source?.type === "column" || (source ? isSortable(source) : false);
  };

  const onDragStart = (event: DragStartEvent) => {
    if (isColumnDrag(event)) return;
    drag.dragProps.onDragStart(event);
  };

  const onDragMove = (event: DragMoveEvent) => {
    if (isColumnDrag(event)) return;
    drag.dragProps.onDragMove(event);
  };

  const onDragEnd = (event: DragEndEvent) => {
    if (isColumnDrag(event)) {
      if (event.canceled) return;
      const source = event.operation.source;
      const target = event.operation.target;
      const fromId = String(source?.id ?? "");
      if (!fromId) return;
      const fromIndex = taskColumns.findIndex((c) => c.id === fromId);
      if (fromIndex < 0) return;

      let toIndex = fromIndex;
      if (isSortable(source) && typeof source.sortable?.index === "number") {
        // @dnd-kit sortable keeps the current index on the source while dragging.
        toIndex = source.sortable.index;
      } else if (target && (target.type === "column" || isSortable(target))) {
        if (isSortable(target) && typeof target.index === "number") {
          toIndex = target.index;
        } else if (sortableIndex(target) !== undefined) {
          toIndex = sortableIndex(target) ?? toIndex;
        } else {
          toIndex = taskColumns.findIndex((c) => c.id === String(target.id));
        }
      }

      if (toIndex < 0 || toIndex === fromIndex) return;
      const ids = taskColumns.map((c) => c.id);
      const [moved] = ids.splice(fromIndex, 1);
      if (!moved) return;
      ids.splice(toIndex, 0, moved);
      moveTaskColumn(moved, ids[toIndex + 1] ?? null);
      return;
    }
    drag.dragProps.onDragEnd(event);
  };

  return (
    <DragDropProvider
      sensors={DRAG_SENSORS}
      plugins={(defaults) => [
        ...defaults.filter((plugin) => plugin !== AutoScroller),
        AutoScroller.configure({ threshold: { x: 0, y: 0.2 } }),
      ]}
      onDragStart={onDragStart}
      onDragMove={onDragMove}
      onDragEnd={onDragEnd}
    >
      <div className="relative flex min-h-0 min-w-0 flex-1">
        <motion.div
          ref={scrollerRef}
          layoutScroll
          className={cn(
            "flex min-h-0 min-w-0 flex-1 snap-x snap-mandatory gap-4 overflow-x-auto overflow-y-hidden p-4 md:snap-none md:px-6",
            !snapping && "snap-none",
          )}
        >
          {taskColumns.map((column, index) => {
            const columnTasks = tasksByColumn.get(column.id) ?? [];
            return (
              <BoardColumn
                key={column.id}
                status={column.id}
                column={column}
                index={index}
                tasks={columnTasks}
                activeId={drag.activeId}
                activeTask={drag.activeTask}
                slotIndex={slotIndexFor(
                  column.id,
                  columnTasks,
                  drag.activeId,
                  drag.placement,
                )}
                settledId={drag.settledId}
                emptyLabel={emptyLabel}
                onEdit={onEdit}
              />
            );
          })}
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
        className={DRAG_OVERLAY_CLASS}
      >
        {(source) => {
          const id = String(source.id);
          const task = tasks.find((item) => item.id === id);
          if (task) {
            return (
              <LiftedCard className="bg-board-card">
                <TaskCardView task={task} lifted />
              </LiftedCard>
            );
          }
          const column = taskColumns.find((c) => c.id === id);
          if (column) {
            const columnTasks = tasksByColumn.get(column.id) ?? [];
            return (
              <LiftedCard className="bg-board-column" rotate={1.5} scale={1.02}>
                <section className="flex max-h-[70vh] min-h-0 w-[320px] flex-col gap-2 rounded-2xl bg-board-column p-2">
                  <header className="flex shrink-0 items-center gap-1 px-1 py-0.5">
                    <span
                      className={cn(
                        "flex items-center gap-1.5 rounded-lg px-2 py-1 text-[13px] font-medium",
                        getStatusPill(taskColumns, column.id),
                      )}
                    >
                      <StatusIcon
                        status={column.id}
                        column={column}
                        className="size-3.5"
                      />
                      {column.label}
                    </span>
                    <span className="ml-1 text-[13px] text-muted-foreground tabular-nums">
                      {columnTasks.length}
                    </span>
                  </header>
                  <div className="-mx-1 flex min-h-0 flex-col gap-2 overflow-hidden px-1 py-0.5">
                    {columnTasks.length > 0 ? (
                      columnTasks.map((t) => (
                        <div key={t.id} className="rounded-xl">
                          <TaskCardView task={t} kanban />
                        </div>
                      ))
                    ) : (
                      <div className="rounded-xl border border-dashed border-foreground/15 px-3 py-8 text-center text-sm text-muted-foreground">
                        Aucune tâche
                      </div>
                    )}
                  </div>
                </section>
              </LiftedCard>
            );
          }
          return null;
        }}
      </DragOverlay>
    </DragDropProvider>
  );
}
