import type { Task, TaskStatus } from "@/features/tasks/types";

export const TASK_DND_TYPE = "task";

export type TaskDragData = { task: Task };

export type Placement = {
  status: TaskStatus;
  index: number;
  beforeId: string | null;
};

/**
 * Position « layout » d'un élément, sans les transforms d'animation en cours
 * (spring de layout motion) entre lui et `boundary`. Évite que le placement
 * oscille pendant que les cartes glissent vers leur place finale.
 */
export function layoutRect(element: Element, boundary: Element | null) {
  const rect = element.getBoundingClientRect();
  let x = 0;
  let y = 0;
  for (
    let node: Element | null = element;
    node && node !== boundary;
    node = node.parentElement
  ) {
    const transform = getComputedStyle(node).transform;
    if (!transform || transform === "none") continue;
    const matrix = new DOMMatrixReadOnly(transform);
    x += matrix.m41;
    y += matrix.m42;
  }
  return {
    left: rect.left - x,
    top: rect.top - y,
    width: rect.width,
    height: rect.height,
  };
}

const COLUMN_TOLERANCE = 16;

/**
 * Colonne sous le pointeur, calculée géométriquement. `elementFromPoint`
 * renvoie par moments `<html>` pendant un drag (overlay, re-render), ce qui
 * donnait un placement nul et faisait sauter l'emplacement vers l'origine.
 * Les interstices entre colonnes sont rattachés à la colonne la plus proche.
 */
export function columnAtPoint(point: { x: number; y: number }) {
  let best: HTMLElement | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const column of document.querySelectorAll<HTMLElement>(
    "[data-column-status]",
  )) {
    const rect = column.getBoundingClientRect();
    const clip = column.parentElement?.getBoundingClientRect();
    const left = Math.max(rect.left, clip?.left ?? rect.left);
    const right = Math.min(rect.right, clip?.right ?? rect.right);
    const top = Math.max(rect.top, clip?.top ?? rect.top);
    const bottom = Math.min(rect.bottom, clip?.bottom ?? rect.bottom);
    if (right <= left || bottom <= top) continue;
    const distance = Math.hypot(
      Math.max(left - point.x, 0, point.x - right),
      Math.max(top - point.y, 0, point.y - bottom),
    );
    if (distance < bestDistance) {
      best = column;
      bestDistance = distance;
    }
  }
  return bestDistance <= COLUMN_TOLERANCE ? best : null;
}

export function placementInColumn(
  column: Element | null | undefined,
  pointerY: number,
  activeId: string,
): Placement | null {
  const status = (column as HTMLElement | null | undefined)?.dataset
    .columnStatus as TaskStatus | undefined;
  if (!column || !status) return null;

  const cards = Array.from(
    column.querySelectorAll<HTMLElement>("[data-task-card]"),
  ).filter((card) => card.dataset.taskCard !== activeId);

  let index = 0;
  for (const card of cards) {
    const rect = layoutRect(card, column);
    if (pointerY > rect.top + rect.height / 2) index += 1;
    else break;
  }

  return { status, index, beforeId: cards[index]?.dataset.taskCard ?? null };
}

export function samePlacement(a: Placement | null, b: Placement | null) {
  return (
    a === b ||
    (a !== null && b !== null && a.status === b.status && a.index === b.index)
  );
}

let lastDragEndedAt = 0;

export function markDragEnd() {
  lastDragEndedAt = Date.now();
}

export function wasJustDragged() {
  return Date.now() - lastDragEndedAt < 250;
}
