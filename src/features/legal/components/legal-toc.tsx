"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const ACTIVATION_OFFSET = 140;

export function LegalToc({
  sections,
  label = "Sommaire",
}: {
  sections: { id: string; title: string }[];
  label?: string;
}) {
  const [activeId, setActiveId] = useState(sections[0]?.id ?? "");

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4;
      if (atBottom) {
        setActiveId(sections[sections.length - 1]?.id ?? "");
        return;
      }
      let current = sections[0]?.id ?? "";
      for (const section of sections) {
        const element = document.getElementById(section.id);
        if (!element) continue;
        if (element.getBoundingClientRect().top <= ACTIVATION_OFFSET) {
          current = section.id;
        } else {
          break;
        }
      }
      setActiveId(current);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [sections]);

  const activeIndex = sections.findIndex((s) => s.id === activeId);

  return (
    <nav aria-label={label} className="hidden lg:block">
      <div className="sticky top-24">
        <div className="flex items-baseline justify-between gap-4">
          <p className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
            {label}
          </p>
          <p className="font-mono text-xs text-muted-foreground tabular-nums">
            {String(Math.max(activeIndex, 0) + 1).padStart(2, "0")} /{" "}
            {String(sections.length).padStart(2, "0")}
          </p>
        </div>
        <ol className="relative mt-5 grid gap-0.5 border-l">
          {sections.map((section, index) => {
            const active = section.id === activeId;
            return (
              <li key={section.id} className="relative">
                {active && (
                  <motion.span
                    layoutId="legal-toc-indicator"
                    aria-hidden="true"
                    transition={{ type: "spring", duration: 0.35, bounce: 0 }}
                    className="absolute inset-y-1 -left-px w-0.5 rounded-full bg-primary"
                  />
                )}
                <a
                  href={`#${section.id}`}
                  aria-current={active ? "location" : undefined}
                  onClick={() => setActiveId(section.id)}
                  className={cn(
                    "flex gap-3 rounded-r-lg py-2 pr-2 pl-4 text-sm leading-5 transition-colors duration-200",
                    active
                      ? "font-medium text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "w-5 shrink-0 font-mono text-xs leading-5 tabular-nums transition-colors duration-200",
                      active ? "text-primary" : "text-muted-foreground/70",
                    )}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span>{section.title}</span>
                </a>
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
