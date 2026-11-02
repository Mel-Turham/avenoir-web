"use client";

import { useInView } from "motion/react";
import { type CSSProperties, type ReactNode, useRef } from "react";
import { cn } from "@/lib/utils";

const rhombus = (cx: number, cy: number, w: number, h: number) =>
  `M${cx} ${cy - h}L${cx + w} ${cy}L${cx} ${cy + h}L${cx - w} ${cy}Z`;

function Frame({ children }: { children: ReactNode }) {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref);

  return (
    <svg
      ref={ref}
      viewBox="0 0 320 280"
      fill="none"
      aria-hidden="true"
      data-active={inView}
      className="fig mx-auto h-auto w-full max-w-[20rem] stroke-foreground/30"
      strokeWidth="1"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

function Plate({ cy, children }: { cy: number; children?: ReactNode }) {
  const w = 120;
  const h = 60;
  const depth = 12;
  return (
    <>
      <path
        d={`M${160 - w} ${cy}V${cy + depth}L160 ${cy + h + depth}L${160 + w} ${cy + depth}V${cy}L160 ${cy + h}Z`}
        className="fill-background"
      />
      <path d={rhombus(160, cy, w, h)} className="fill-background" />
      {children}
    </>
  );
}

const STACK = [
  { cy: 190, spread: 0 },
  { cy: 168, spread: 4 },
  { cy: 146, spread: 8 },
  { cy: 124, spread: 12 },
];

export function FigStack() {
  return (
    <Frame>
      {STACK.map(({ cy, spread }) => (
        <g
          key={cy}
          className="fig-spread"
          style={{ "--fig-y": `${-spread}px` } as CSSProperties}
        >
          <Plate cy={cy} />
        </g>
      ))}
      <g className="fig-spread" style={{ "--fig-y": "-16px" } as CSSProperties}>
        <Plate cy={78}>
          {[1, 2, 3, 4].map((step) => (
            <g key={step}>
              <path
                d={`M${160 - 24 * step} ${18 + 12 * step}L${280 - 24 * step} ${78 + 12 * step}`}
              />
              <path
                d={`M${160 + 24 * step} ${18 + 12 * step}L${40 + 24 * step} ${78 + 12 * step}`}
              />
            </g>
          ))}
          <path
            d={rhombus(160, 54, 24, 12)}
            className="fig-cell fill-primary/30 stroke-primary"
          />
        </Plate>
      </g>
    </Frame>
  );
}

function Cube({ cx, cy, size }: { cx: number; cy: number; size: number }) {
  const h = size / 2;
  return (
    <>
      <path
        d={`M${cx - size} ${cy}V${cy + size}L${cx} ${cy + size + h}L${cx + size} ${cy + size}V${cy}L${cx} ${cy + h}Z`}
        className="fill-background"
      />
      <path d={`M${cx} ${cy + h}V${cy + size + h}`} />
      <path d={rhombus(cx, cy, size, h)} className="fill-background" />
    </>
  );
}

const CUBES = [
  {
    cx: 160,
    cy: 52,
    x: 0,
    y: -14,
    tint: "fill-system-purple/35 stroke-system-purple",
  },
  {
    cx: 92,
    cy: 92,
    x: -18,
    y: -6,
    tint: "fill-system-blue/35 stroke-system-blue",
  },
  {
    cx: 228,
    cy: 96,
    x: 18,
    y: -6,
    tint: "fill-system-orange/35 stroke-system-orange",
  },
  {
    cx: 160,
    cy: 150,
    x: 0,
    y: 14,
    tint: "fill-system-green/35 stroke-system-green",
  },
];

export function FigCubes() {
  const size = 56;
  return (
    <Frame>
      {CUBES.map(({ cx, cy, x, y, tint }) => (
        <g
          key={`${cx}-${cy}`}
          className="fig-split"
          style={{ "--fig-x": `${x}px`, "--fig-y": `${y}px` } as CSSProperties}
        >
          <Cube cx={cx} cy={cy} size={size} />
          <path
            d={rhombus(cx, cy, size, size / 2)}
            className={cn("fig-tint", tint)}
          />
        </g>
      ))}
    </Frame>
  );
}

const SLICES = [8, 7, 6, 5, 4, 3, 2, 1, 0, -1];

function slicePath(position: number) {
  const x = 64 + position * 14;
  const y = 186 - position * 7;
  const height = 96;
  return `M${x} ${y}L${x + 66} ${y + 33}V${y + 33 - height}L${x} ${y - height}Z`;
}

export function FigSlices() {
  return (
    <Frame>
      <g className="fig-advance">
        {SLICES.map((position) => (
          <g
            key={position}
            className={cn(
              position === 8 && "fig-leave",
              position === -1 && "fig-enter",
            )}
          >
            <path d={slicePath(position)} className="fill-background" />
            {position <= 0 && (
              <path
                d={slicePath(position)}
                className={cn(
                  "fill-primary/25 stroke-primary",
                  position === 0 && "fig-leave",
                )}
              />
            )}
          </g>
        ))}
      </g>
    </Frame>
  );
}
