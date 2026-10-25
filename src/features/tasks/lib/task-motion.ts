export const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export const CARD_SPRING = {
  type: "spring",
  visualDuration: 0.22,
  bounce: 0,
} as const;

export const REVEAL = {
  height: { duration: 0.2, ease: EASE_OUT },
  opacity: { duration: 0.12 },
} as const;
