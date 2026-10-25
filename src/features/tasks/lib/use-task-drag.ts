"use client";

import type { DropAnimationFunction } from "@dnd-kit/dom";
import type {
  DragEndEvent,
  DragMoveEvent,
  DragStartEvent,
} from "@dnd-kit/react";
import { animate } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { toast } from "sonner";
import {
  markDragEnd,
  type Placement,
  placementInColumn,
  samePlacement,
} from "@/features/tasks/lib/task-dnd";
import { CARD_SPRING } from "@/features/tasks/lib/task-motion";
import {
  TASK_STATUS_LABELS,
  type Task,
  type TaskStatus,
} from "@/features/tasks/types";
import { useAppStore } from "@/store/app-store";

export type Point = { x: number; y: number };

type Options = {
  resolveColumn?: (
    pointer: Point,
    hit: Element | null,
  ) => Element | null | undefined;
  onStart?: (pointer: Point) => void;
  onDrop?: () => void;
  onFinish?: () => void;
};

type PendingDrop = { id: string; target: Placement; task: Task };

const DROP_FALLBACK = 500;

export function useTaskDrag(options: Options = {}) {
  const { tasks, moveTask } = useAppStore();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [placement, setPlacement] = useState<Placement | null>(null);
  const [settledId, setSettledId] = useState<string | null>(null);
  const [dropping, setDropping] = useState(false);
  const placementRef = useRef<Placement | null>(null);
  const pendingRef = useRef<PendingDrop | null>(null);
  const slotRectRef = useRef<DOMRect | null>(null);
  const dropTimerRef = useRef<number | null>(null);
  const commitRef = useRef<() => void>(() => {});
  const optionsRef = useRef(options);

  useEffect(() => {
    optionsRef.current = options;
  });

  useEffect(
    () => () => {
      if (dropTimerRef.current) window.clearTimeout(dropTimerRef.current);
    },
    [],
  );

  const activeTask = activeId
    ? (tasks.find((task) => task.id === activeId) ?? null)
    : null;

  const updatePlacement = (next: Placement | null) => {
    placementRef.current = next;
    setPlacement(next);
  };

  const resolvePlacement = (pointer: Point, id: string) => {
    const hit = document.elementFromPoint(pointer.x, pointer.y);
    const resolve = optionsRef.current.resolveColumn;
    const column = resolve
      ? resolve(pointer, hit)
      : hit?.closest("[data-column-status]");
    return placementInColumn(column, pointer.y, id);
  };

  const finish = () => {
    markDragEnd();
    optionsRef.current.onFinish?.();
    setActiveId(null);
    setDropping(false);
    updatePlacement(null);
  };

  const commitDrop = () => {
    if (dropTimerRef.current) window.clearTimeout(dropTimerRef.current);
    dropTimerRef.current = null;
    const pending = pendingRef.current;
    pendingRef.current = null;
    if (!pending) return;
    const { id, target, task } = pending;
    flushSync(() => {
      setSettledId(id);
      moveTask(id, target.status, target.beforeId);
      finish();
    });
    window.setTimeout(() => setSettledId(null), 150);
    if (task.status !== target.status) {
      toast.success(
        `Déplacée dans « ${TASK_STATUS_LABELS[target.status as TaskStatus]} »`,
        { description: task.title },
      );
    }
  };

  useEffect(() => {
    commitRef.current = commitDrop;
  });

  const onDragStart = ({ operation }: DragStartEvent) => {
    const { source, position } = operation;
    if (!source) return;
    const pointer = { x: position.current.x, y: position.current.y };
    optionsRef.current.onStart?.(pointer);
    setActiveId(String(source.id));
    updatePlacement(null);
  };

  const onDragMove = ({ operation }: DragMoveEvent) => {
    const { source, position } = operation;
    if (!source) return;
    const pointer = { x: position.current.x, y: position.current.y };
    const next = resolvePlacement(pointer, String(source.id));
    if (!samePlacement(placementRef.current, next)) updatePlacement(next);
  };

  const onDragEnd = ({ operation, canceled }: DragEndEvent) => {
    const { source, position } = operation;
    if (canceled || !source) {
      finish();
      return;
    }
    const id = String(source.id);
    const target = resolvePlacement(
      { x: position.current.x, y: position.current.y },
      id,
    );
    const task = tasks.find((item) => item.id === id);
    if (!task || !target) {
      finish();
      return;
    }
    pendingRef.current = { id, target, task };
    optionsRef.current.onDrop?.();
    updatePlacement(target);
    setDropping(true);
    slotRectRef.current =
      document.querySelector("[data-drop-slot]")?.getBoundingClientRect() ??
      null;
    dropTimerRef.current = window.setTimeout(
      () => commitRef.current(),
      DROP_FALLBACK,
    );
  };

  const dropAnimation: DropAnimationFunction = async ({
    element,
    feedbackElement,
  }) => {
    const pending = pendingRef.current !== null;
    const to = pending
      ? (slotRectRef.current ??
        document.querySelector("[data-drop-slot]")?.getBoundingClientRect())
      : element.getBoundingClientRect();
    if (to) {
      const from = feedbackElement.getBoundingClientRect();
      await animate(
        feedbackElement,
        { x: to.left - from.left, y: to.top - from.top },
        CARD_SPRING,
      );
    }
    commitRef.current();
  };

  return {
    activeId,
    activeTask,
    placement,
    settledId,
    dropping,
    dropAnimation,
    dragProps: { onDragStart, onDragMove, onDragEnd },
  };
}
