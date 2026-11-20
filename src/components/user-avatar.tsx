import Image from "next/image";
import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

const SIZES = {
  xs: "size-5",
  sm: "size-6",
  md: "size-8",
  lg: "size-10",
  xl: "size-16",
} as const;

const PIXELS = { xs: 20, sm: 24, md: 32, lg: 40, xl: 64 } as const;

export type AvatarSize = keyof typeof SIZES;

function hash(value: string) {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function avatarGradient(seed: string): CSSProperties {
  const h = hash(seed);
  const hue = h % 360;
  const spread = 40 + (h % 70);
  const angle = (h >> 8) % 360;
  const x = 20 + ((h >> 4) % 60);
  const y = 20 + ((h >> 12) % 60);
  const a = `oklch(0.74 0.17 ${hue})`;
  const b = `oklch(0.62 0.21 ${(hue + spread) % 360})`;
  const c = `oklch(0.84 0.13 ${(hue + spread * 2) % 360})`;

  return {
    backgroundImage: `radial-gradient(circle at ${x}% ${y}%, ${c} 0%, transparent 55%), conic-gradient(from ${angle}deg, ${a}, ${b}, ${a})`,
  };
}

export function UserAvatar({
  seed,
  name,
  src,
  size = "md",
  className,
}: {
  seed: string;
  name: string;
  src?: string | null;
  size?: AvatarSize;
  className?: string;
}) {
  if (src) {
    return (
      <Image
        src={src}
        alt={name}
        title={name}
        width={PIXELS[size]}
        height={PIXELS[size]}
        className={cn(
          "inline-block shrink-0 rounded-full object-cover shadow-[0_0_0_0.5px_rgb(0_0_0/0.08)]",
          SIZES[size],
          className,
        )}
      />
    );
  }

  return (
    <span
      role="img"
      aria-label={name}
      title={name}
      style={avatarGradient(seed)}
      className={cn(
        "inline-block shrink-0 rounded-full shadow-[inset_0_1px_1px_rgb(255_255_255/0.45),inset_0_-1px_2px_rgb(0_0_0/0.12),0_0_0_0.5px_rgb(0_0_0/0.08)]",
        SIZES[size],
        className,
      )}
    />
  );
}

export function UserAvatarStack({
  people,
  max = 4,
  size = "sm",
  ringClassName = "ring-background",
  className,
}: {
  people: { id: string; name: string; src?: string | null }[];
  max?: number;
  size?: AvatarSize;
  ringClassName?: string;
  className?: string;
}) {
  const visible = people.slice(0, max);
  const rest = people.length - visible.length;

  return (
    <span className={cn("flex items-center", className)}>
      {visible.map((person, index) => (
        <UserAvatar
          key={person.id}
          seed={person.id}
          name={person.name}
          src={person.src}
          size={size}
          className={cn("ring-2", ringClassName, index > 0 && "-ml-1.5")}
        />
      ))}
      {rest > 0 && (
        <span className="ml-1.5 text-xs font-medium text-muted-foreground tabular-nums">
          +{rest}
        </span>
      )}
    </span>
  );
}
