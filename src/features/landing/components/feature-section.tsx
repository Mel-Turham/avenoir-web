"use client";

import { Add01Icon, ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import Link from "next/link";
import { useRef, useState } from "react";
import { ThemedImage } from "@/components/themed-image";
import { Reveal } from "@/features/landing/components/reveal";
import { cn } from "@/lib/utils";

const EASE_APPLE = [0.23, 1, 0.32, 1] as const;

export type FeatureItem = { title: string; description: string };

export type FeatureSectionProps = {
  id: string;
  title: [string, string];
  description: string;
  main: { name: string; width: number; height: number };
  overlay: { name: string; width: number; height: number; className: string };
  features: FeatureItem[];
};

function FeatureRow({
  item,
  open,
  onToggle,
}: {
  item: FeatureItem;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="group flex items-center gap-2 py-1.5 text-left text-base text-muted-foreground transition-colors hover:text-foreground aria-expanded:text-foreground"
      >
        {item.title}
        <HugeiconsIcon
          icon={Add01Icon}
          className={cn(
            "size-3.5 transition-transform duration-200 ease-apple",
            open && "rotate-45",
          )}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.p
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: EASE_APPLE }}
            className="max-w-sm overflow-hidden text-sm leading-6 text-muted-foreground"
          >
            <span className="block pb-2">{item.description}</span>
          </motion.p>
        )}
      </AnimatePresence>
    </li>
  );
}

function LayeredVisual({
  main,
  overlay,
}: {
  main: FeatureSectionProps["main"];
  overlay: FeatureSectionProps["overlay"];
}) {
  const reduceMotion = useReducedMotion();
  const visualRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: visualRef,
    offset: ["start end", "end start"],
  });
  const drift = useTransform(
    scrollYProgress,
    (p) => `translateY(${(0.5 - p) * 48}px)`,
  );

  return (
    <Reveal delay={0.08}>
      <div
        ref={visualRef}
        aria-hidden="true"
        className="relative mt-14 h-[24rem] overflow-hidden [mask-image:linear-gradient(to_bottom,black_72%,transparent)] sm:h-[36rem] lg:h-[42rem]"
      >
        <div className="absolute inset-0 [mask-image:linear-gradient(to_right,black_70%,transparent)]">
          <ThemedImage
            lightSrc={`/landing/${main.name}-light.webp`}
            darkSrc={`/landing/${main.name}-dark.webp`}
            alt=""
            width={main.width}
            height={main.height}
            sizes="1100px"
            className="absolute top-6 left-[16%] h-auto w-[760px] max-w-none rounded-xl border sm:w-[1100px]"
          />
        </div>
        <motion.div
          style={reduceMotion ? undefined : { transform: drift }}
          className={cn(
            "absolute top-0 bottom-0 left-0 overflow-hidden",
            overlay.className,
          )}
        >
          <ThemedImage
            lightSrc={`/landing/${overlay.name}-light.webp`}
            darkSrc={`/landing/${overlay.name}-dark.webp`}
            alt=""
            width={overlay.width}
            height={overlay.height}
            sizes="460px"
            className="h-auto w-full rounded-[1.75rem] border"
          />
        </motion.div>
      </div>
    </Reveal>
  );
}

export function FeatureSection({
  id,
  title,
  description,
  main,
  overlay,
  features,
}: FeatureSectionProps) {
  const [openItem, setOpenItem] = useState<string | null>(null);
  const half = Math.ceil(features.length / 2);
  const columns = [features.slice(0, half), features.slice(half)];

  return (
    <section id={id} className="scroll-mt-16 border-t py-20 lg:py-28">
      <div className="mx-auto max-w-[86rem] px-4 sm:px-6">
        <Reveal className="grid gap-6 lg:grid-cols-2">
          <h2 className="text-4xl leading-[1.05] font-semibold tracking-[-0.035em] sm:text-5xl lg:whitespace-nowrap">
            {title[0]} {title[1]}
          </h2>
          <div>
            <p className="max-w-xl text-xl leading-8 text-foreground/80 sm:text-2xl sm:leading-9">
              {description}
            </p>
            <Link
              href="/signup"
              className="group mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Essayer
              <HugeiconsIcon
                icon={ArrowRight02Icon}
                className="size-4 transition-transform duration-200 ease-apple group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </Reveal>

        <LayeredVisual main={main} overlay={overlay} />

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <p className="text-base text-muted-foreground">Fonctionnalités</p>
          <div className="grid gap-x-8 gap-y-1 sm:grid-cols-2">
            {columns.map((column, index) => (
              <ul
                key={column[0]?.title}
                className={cn(index === 1 && "sm:border-l sm:pl-8")}
              >
                {column.map((item) => (
                  <FeatureRow
                    key={item.title}
                    item={item}
                    open={openItem === item.title}
                    onToggle={() =>
                      setOpenItem((current) =>
                        current === item.title ? null : item.title,
                      )
                    }
                  />
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
