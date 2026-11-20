"use client";

import type { DropAnimationFunction } from "@dnd-kit/dom";
import type {
  DragEndEvent,
  DragMoveEvent,
  DragStartEvent,
} from "@dnd-kit/react";
import { animate } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { sileo } from "sileo";
import {
  LIFTED_CARD_ATTRIBUTE,
  REST_SHADOW,
} from "@/features/tasks/components/lifted-card";
import { useTaskActions } from "@/features/tasks/hooks/use-task-actions";
import {
  columnAtPoint,
  layoutRect,
  markDragEnd,
  type Placement,
  placementInColumn,
  samePlacement,
} from "@/features/tasks/lib/task-dnd";
import { CARD_SPRING } from "@/features/tasks/lib/task-motion";
import type { Task, TaskStatus } from "@/features/tasks/types";
import { selectTaskColumns, selectTasks, useAppStore } from "@/store/app-store";

export type Point = { x: number; y: number };

type Options = {
  resolveColumn?: (pointer: Point) => Element | null | undefined;
  onStart?: (pointer: Point) => void;
  onDrop?: () => void;
  onFinish?: () => void;
};

// `target` est null quand le drag est annulé ou lâché hors d'une colonne :
// la carte retourne alors à sa place d'origine sans rien modifier.
type PendingDrop = { id: string; target: Placement | null; task: Task };

const DROP_FALLBACK = 600;
const SLOT_SELECTOR = "[data-drop-slot]";
const COLUMN_SELECTOR = "[data-column-status]";
const OVERLAY_SELECTOR = "[data-dnd-overlay]";
const DROPPING_ATTRIBUTE = "data-dnd-dropping";
const SETTLE_MAX_FRAMES = 120;

const nextFrame = () =>
  new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

async function waitForSlot(status: string) {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const slot = document.querySelector<HTMLElement>(SLOT_SELECTOR);
    const column = slot?.closest<HTMLElement>(COLUMN_SELECTOR);
    if (slot && column?.dataset.columnStatus === status) return slot;
    await nextFrame();
  }
  return document.querySelector<HTMLElement>(SLOT_SELECTOR);
}

export function useTaskDrag(options: Options = {}) {
  const { moveTask } = useTaskActions();
  const tasks = useAppStore(selectTasks);
  const taskColumns = useAppStore(selectTaskColumns);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [placement, setPlacement] = useState<Placement | null>(null);
  const [settledId, setSettledId] = useState<string | null>(null);
  const placementRef = useRef<Placement | null>(null);
  const pendingRef = useRef<PendingDrop | null>(null);
  const pointerRef = useRef<Point | null>(null);
  const dropTimerRef = useRef<number | null>(null);
  const flightRef = useRef(false);
  const settleTimerRef = useRef<number | null>(null);
  const commitRef = useRef<() => void>(() => {});
  const optionsRef = useRef(options);

  useEffect(() => {
    optionsRef.current = options;
  });

  const moveFrameRef = useRef(0);
  const moveIdRef = useRef<string | null>(null);

  const cancelMoveFrame = () => {
    if (moveFrameRef.current) cancelAnimationFrame(moveFrameRef.current);
    moveFrameRef.current = 0;
  };

  useEffect(
    () => () => {
      if (moveFrameRef.current) cancelAnimationFrame(moveFrameRef.current);
      if (dropTimerRef.current) window.clearTimeout(dropTimerRef.current);
      if (settleTimerRef.current) window.clearTimeout(settleTimerRef.current);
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
    const resolve = optionsRef.current.resolveColumn;
    const column = resolve ? resolve(pointer) : columnAtPoint(pointer);
    return placementInColumn(column, pointer.y, id);
  };

  const syncPlacement = (pointer: Point, id: string) => {
    const next = resolvePlacement(pointer, id);

    if (!samePlacement(placementRef.current, next)) updatePlacement(next);
  };

  // Le pointeur peut rester immobile pendant que le board ou la page défile
  // (auto-scroll, changement de colonne) : on recalcule le placement au scroll.
  useEffect(() => {
    if (!activeId) return;
    let frame = 0;
    const onScroll = () => {
      if (frame || pendingRef.current) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const pointer = pointerRef.current;
        if (pointer && !pendingRef.current) syncPlacement(pointer, activeId);
      });
    };
    window.addEventListener("scroll", onScroll, {
      capture: true,
      passive: true,
    });
    return () => {
      window.removeEventListener("scroll", onScroll, { capture: true });
      if (frame) cancelAnimationFrame(frame);
    };
    // biome-ignore lint/correctness/useExhaustiveDependencies: syncPlacement lit uniquement des refs
  }, [activeId]);

  const finish = () => {
    cancelMoveFrame();
    markDragEnd();
    optionsRef.current.onFinish?.();
    pointerRef.current = null;
    setActiveId(null);
    updatePlacement(null);
  };

  const commitDrop = () => {
    if (dropTimerRef.current) window.clearTimeout(dropTimerRef.current);
    dropTimerRef.current = null;
    const pending = pendingRef.current;
    pendingRef.current = null;
    if (!pending) return;
    const { id, target, task } = pending;
    if (target) {
      setSettledId(id);
      moveTask(id, target.status, target.beforeId);
    }
    finish();
    if (!target) return;
    if (settleTimerRef.current) window.clearTimeout(settleTimerRef.current);
    settleTimerRef.current = window.setTimeout(
      () => setSettledId((current) => (current === id ? null : current)),
      150,
    );
    if (task.status !== target.status) {
      const label =
        taskColumns.find((c) => c.id === target.status)?.label ?? target.status;
      sileo.success({
        title: `Déplacée dans « ${label} »`,
        description: task.title,
      });
    }
  };

  useEffect(() => {
    commitRef.current = commitDrop;
  });

  const onDragStart = ({ operation }: DragStartEvent) => {
    const { source, position } = operation;
    if (!source) return;
    // Un drag précédent encore en vol d'atterrissage est validé d'abord.
    if (pendingRef.current) commitRef.current();
    const pointer = { x: position.current.x, y: position.current.y };
    pointerRef.current = pointer;
    for (const overlay of document.querySelectorAll<HTMLElement>(
      OVERLAY_SELECTOR,
    )) {
      overlay.style.visibility = "";
    }
    optionsRef.current.onStart?.(pointer);
    setActiveId(String(source.id));
    updatePlacement(null);
  };

  // `pointermove` peut tomber plusieurs fois par frame : chaque calcul de
  // placement lit la géométrie (getBoundingClientRect / getComputedStyle),
  // on le regroupe donc en un seul passage par frame.
  const onDragMove = ({ operation }: DragMoveEvent) => {
    const { source, position } = operation;
    if (!source) return;
    pointerRef.current = { x: position.current.x, y: position.current.y };
    moveIdRef.current = String(source.id);
    if (moveFrameRef.current) return;
    moveFrameRef.current = requestAnimationFrame(() => {
      moveFrameRef.current = 0;
      const pointer = pointerRef.current;
      const id = moveIdRef.current;
      if (pointer && id && !pendingRef.current) syncPlacement(pointer, id);
    });
  };

  const onDragEnd = ({ operation, canceled }: DragEndEvent) => {
    cancelMoveFrame();
    const { source, position } = operation;
    if (!source) {
      finish();
      return;
    }
    const id = String(source.id);
    const task = tasks.find((item) => item.id === id);
    if (!task) {
      finish();
      return;
    }
    const target = canceled
      ? null
      : resolvePlacement({ x: position.current.x, y: position.current.y }, id);
    pendingRef.current = { id, target, task };
    flightRef.current = false;
    optionsRef.current.onDrop?.();
    // Pas de re-render au lâcher si l'emplacement affiché est déjà le bon :
    // dnd-kit attend la fin du rendu avant de lancer l'animation d'atterrissage.
    if (!samePlacement(placementRef.current, target)) updatePlacement(target);
    // Filet de sécurité : uniquement si dnd-kit ne lance jamais l'animation.
    dropTimerRef.current = window.setTimeout(() => {
      if (!flightRef.current) commitRef.current();
    }, DROP_FALLBACK);
  };

  const dropAnimation: DropAnimationFunction = async ({ feedbackElement }) => {
    const pending = pendingRef.current;
    if (!pending || !(feedbackElement instanceof HTMLElement)) return;
    flightRef.current = true;

    const slot = await waitForSlot(
      pending.target?.status ?? pending.task.status,
    );
    const to = slot ? layoutRect(slot, slot.closest(COLUMN_SELECTOR)) : null;
    if (to) {
      const from = feedbackElement.getBoundingClientRect();
      const dx = to.left - from.left;
      const dy = to.top - from.top;
      const [startX = 0, startY = 0] = getComputedStyle(feedbackElement)
        .translate.split(" ")
        .map((value) => Number.parseFloat(value) || 0);
      // dnd-kit force `translate` en !important tant que l'attribut
      // `data-dnd-dropping` est absent : on le pose pour pouvoir l'animer.
      // La valeur inline est posée d'abord : sans ça, la carte retomberait
      // une frame à sa position d'origine au moment où la règle !important saute.
      feedbackElement.style.setProperty(
        "translate",
        `${startX}px ${startY}px 0`,
      );
      feedbackElement.setAttribute(DROPPING_ATTRIBUTE, "");
      const lifted = feedbackElement.querySelector<HTMLElement>(
        `[${LIFTED_CARD_ATTRIBUTE}]`,
      );
      await Promise.all([
        animate(0, 1, {
          ...CARD_SPRING,
          onUpdate: (progress) => {
            feedbackElement.style.setProperty(
              "translate",
              `${startX + dx * progress}px ${startY + dy * progress}px 0`,
            );
          },
        }),
        lifted &&
          animate(
            lifted,
            { scale: 1, rotate: 0, boxShadow: REST_SHADOW },
            CARD_SPRING,
          ),
      ]);
    }
    commitRef.current();
    // On attend que React ait rendu la vraie carte (l'emplacement disparaît),
    // puis on masque l'overlay : sinon dnd-kit réinitialise sa position
    // (retour vers l'origine) avant que React ne le démonte.
    for (
      let frame = 0;
      frame < SETTLE_MAX_FRAMES && document.querySelector(SLOT_SELECTOR);
      frame += 1
    ) {
      await nextFrame();
    }
    await nextFrame();
    await nextFrame();
    feedbackElement.style.visibility = "hidden";
    feedbackElement.removeAttribute(DROPPING_ATTRIBUTE);
  };

  return {
    activeId,
    activeTask,
    placement,
    settledId,
    dropAnimation,
    dragProps: { onDragStart, onDragMove, onDragEnd },
  };
}
