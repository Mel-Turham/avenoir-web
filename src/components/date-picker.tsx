"use client";

import { Calendar01Icon, Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { capitalize, fmt, locale } from "@/lib/date";

type DatePickerProps = {
  value: Date | undefined;
  onChange: (day: Date | undefined) => void;
  placeholder?: string;
  clearable?: boolean;
};

export function DatePicker({
  value,
  onChange,
  placeholder = "Choisir une date",
  clearable = false,
}: DatePickerProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              className="h-9 w-full justify-start rounded-2xl bg-input/50 px-3 font-normal hover:bg-input/70 aria-expanded:bg-input/70 dark:hover:bg-input/70"
            />
          }
        >
          <HugeiconsIcon
            icon={Calendar01Icon}
            className="text-muted-foreground"
          />
          {value ? (
            capitalize(fmt(value, "EEE d MMM yyyy"))
          ) : (
            <span className="text-muted-foreground">{placeholder}</span>
          )}
        </PopoverTrigger>
        <PopoverContent align="start" className="w-auto p-0">
          <Calendar
            mode="single"
            locale={locale}
            weekStartsOn={1}
            selected={value}
            defaultMonth={value}
            onSelect={(day) => {
              if (day) onChange(day);
              setOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>
      {clearable && value && (
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          className="absolute top-1/2 right-1.5 -translate-y-1/2"
          aria-label="Effacer la date"
          onClick={() => onChange(undefined)}
        >
          <HugeiconsIcon icon={Cancel01Icon} />
        </Button>
      )}
    </div>
  );
}
