import { PointerActivationConstraints } from "@dnd-kit/dom";
import { KeyboardSensor, PointerSensor } from "@dnd-kit/react";
import { isTypingTarget } from "@/lib/dom";

const isNoDragTarget = (target: EventTarget | null) =>
  target instanceof Element && target.closest("[data-no-drag]") !== null;

const MOUSE_DRAG_DISTANCE = 6;
const TOUCH_DRAG_DELAY = 250;
const TOUCH_DRAG_TOLERANCE = 8;

export const DRAG_SENSORS = [
  PointerSensor.configure({
    preventActivation: (event) =>
      isTypingTarget(event.target) || isNoDragTarget(event.target),
    activationConstraints: (event) =>
      event.pointerType === "mouse"
        ? [
            new PointerActivationConstraints.Distance({
              value: MOUSE_DRAG_DISTANCE,
            }),
          ]
        : [
            new PointerActivationConstraints.Delay({
              value: TOUCH_DRAG_DELAY,
              tolerance: TOUCH_DRAG_TOLERANCE,
            }),
          ],
  }),
  KeyboardSensor,
];

export const DRAG_OVERLAY_CLASS =
  "pointer-events-none fixed top-0 left-0 z-50 [&:not([data-dnd-dragging])]:invisible";
