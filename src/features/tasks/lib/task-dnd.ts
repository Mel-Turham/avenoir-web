import type { Task, TaskStatus } from "@/features/tasks/types";

export const TASK_DND_TYPE = "task";

export type TaskDragData = { task: Task };

export type Placement = {
  status: TaskStatus;
  index: number;
  beforeId: string | null;
};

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
    const rect = card.getBoundingClientRect();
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
