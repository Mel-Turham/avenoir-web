"use client";

import {
  Search01Icon,
  Tick02Icon,
  UnfoldMoreIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import { FadeArc } from "@/components/fade-arc";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useTimezones } from "@/features/timezones/hooks/use-timezones";
import { timezoneLabel } from "@/features/timezones/lib/timezone-label";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { cn } from "@/lib/utils";

export function TimezonePicker({
  value,
  onChange,
  className,
  disabled,
}: {
  value: string;
  onChange: (timezone: string) => void;
  className?: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const query = useDebouncedValue(search.trim());
  const listId = useId();
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const sentinel = useRef<HTMLDivElement>(null);
  const {
    timezones,
    total,
    isPending,
    isError,
    isFetching,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useTimezones(query, open);

  useEffect(() => {
    const target = sentinel.current;
    if (!open || !target || !hasNextPage) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting && !isFetchingNextPage) fetchNextPage();
      },
      { root: list.current, rootMargin: "120px" },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [open, hasNextPage, isFetchingNextPage, fetchNextPage]);

  function select(timezone: string) {
    onChange(timezone);
    setOpen(false);
  }

  function moveFocus(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const options = Array.from(
      list.current?.querySelectorAll<HTMLButtonElement>("[role=option]") ?? [],
    );
    if (!options.length) return;
    const index = options.indexOf(document.activeElement as HTMLButtonElement);
    const next =
      event.key === "ArrowDown"
        ? Math.min(index + 1, options.length - 1)
        : index <= 0
          ? -1
          : index - 1;
    if (next === -1) {
      input.current?.focus();
      return;
    }
    options[next]?.focus();
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setSearch("");
      }}
    >
      <PopoverTrigger
        disabled={disabled}
        render={
          <button
            type="button"
            aria-haspopup="listbox"
            className={cn(
              "flex items-center justify-between gap-1.5 rounded-2xl border bg-input/50 px-3 py-2 text-left text-sm whitespace-nowrap transition-[color,box-shadow] duration-200 outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50 data-popup-open:border-ring",
              className,
            )}
          />
        }
      >
        <span className="truncate">{timezoneLabel(value)}</span>
        <HugeiconsIcon
          icon={UnfoldMoreIcon}
          strokeWidth={2}
          className="pointer-events-none size-4 shrink-0 text-muted-foreground"
        />
      </PopoverTrigger>
      <PopoverContent
        align="end"
        initialFocus={input}
        className="w-(--anchor-width) min-w-80 gap-0 overflow-hidden rounded-2xl p-0"
      >
        <div className="flex items-center gap-2 border-b px-3">
          <HugeiconsIcon
            icon={Search01Icon}
            className="size-4 shrink-0 text-muted-foreground"
          />
          <input
            ref={input}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={moveFocus}
            placeholder="Ville, pays, CET, UTC+1…"
            aria-label="Rechercher un fuseau horaire"
            aria-controls={listId}
            className="h-11 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          {isFetching && !isFetchingNextPage && (
            <FadeArc aria-label="Chargement" className="size-4 shrink-0" />
          )}
        </div>
        <div
          ref={list}
          id={listId}
          role="listbox"
          aria-label="Fuseaux horaires"
          onKeyDown={moveFocus}
          className="max-h-72 overflow-y-auto overscroll-contain p-1.5"
        >
          {isPending ? (
            <div className="flex justify-center py-6">
              <FadeArc aria-label="Chargement" className="size-5" />
            </div>
          ) : isError ? (
            <p className="px-2 py-6 text-center text-sm text-muted-foreground">
              Impossible de charger les fuseaux horaires.
            </p>
          ) : timezones.length === 0 ? (
            <p className="px-2 py-6 text-center text-sm text-muted-foreground">
              Aucun fuseau ne correspond à « {query} ».
            </p>
          ) : (
            timezones.map((timezone) => {
              const selected = timezone.id === value;
              return (
                <button
                  key={timezone.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => select(timezone.id)}
                  className="flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left outline-none hover:bg-foreground/10 focus-visible:bg-foreground/10"
                >
                  <span className="w-16 shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
                    {timezone.offsetLabel}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm">
                      {timezone.city}
                      {timezone.abbreviation && (
                        <span className="ml-1.5 text-xs text-muted-foreground">
                          {timezone.abbreviation}
                        </span>
                      )}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {timezone.name}
                    </span>
                  </span>
                  {selected && (
                    <HugeiconsIcon
                      icon={Tick02Icon}
                      strokeWidth={2}
                      className="size-4 shrink-0"
                    />
                  )}
                </button>
              );
            })
          )}
          {hasNextPage && (
            <div ref={sentinel} className="flex justify-center py-2">
              {isFetchingNextPage && (
                <FadeArc aria-label="Chargement" className="size-4" />
              )}
            </div>
          )}
        </div>
        {!isPending && !isError && total > 0 && (
          <p className="border-t px-3 py-2 text-xs text-muted-foreground">
            {timezones.length} sur {total} fuseaux
          </p>
        )}
      </PopoverContent>
    </Popover>
  );
}
