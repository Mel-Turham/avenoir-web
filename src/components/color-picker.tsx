import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { COLOR_OPTIONS, COLORS, type ColorKey } from "@/lib/colors";
import { cn } from "@/lib/utils";

export function ColorPicker({
  name,
  value,
  onChange,
}: {
  name: string;
  value: ColorKey;
  onChange: (color: ColorKey) => void;
}) {
  return (
    <fieldset className="flex flex-wrap gap-2">
      <legend className="sr-only">Couleur</legend>
      {COLOR_OPTIONS.map((option) => (
        <label
          key={option.value}
          title={option.label}
          className={cn(
            "flex size-8 cursor-pointer items-center justify-center rounded-full text-white ring-offset-2 ring-offset-background transition-shadow has-focus-visible:ring-2 has-focus-visible:ring-ring",
            COLORS[option.value].dot,
            value === option.value && "ring-2 ring-foreground",
          )}
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
            className="sr-only"
            aria-label={option.label}
          />
          {value === option.value && (
            <HugeiconsIcon icon={Tick02Icon} className="size-4" />
          )}
        </label>
      ))}
    </fieldset>
  );
}
