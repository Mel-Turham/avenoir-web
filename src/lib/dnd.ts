import { KeyboardSensor, PointerSensor } from "@dnd-kit/react";
import { isTypingTarget } from "@/lib/dom";

const isNoDragTarget = (target: EventTarget | null) =>
  target instanceof Element && target.closest("[data-no-drag]") !== null;

export const DRAG_SENSORS = [
  PointerSensor.configure({
    preventActivation: (event) =>
      isTypingTarget(event.target) || isNoDragTarget(event.target),
  }),
  KeyboardSensor,
];
