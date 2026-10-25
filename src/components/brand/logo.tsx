import Image from "next/image";
import { cn } from "@/lib/utils";

type LogoProps = {
  size?: number;
  priority?: boolean;
  className?: string;
};

export function Logo({ size = 32, priority = false, className }: LogoProps) {
  return (
    <Image
      src="/logo-avenoir.png"
      alt="Avenoir"
      width={size}
      height={size}
      sizes={`${size}px`}
      quality={100}
      priority={priority}
      draggable={false}
      className={cn("shrink-0 select-none object-contain", className)}
      style={{ width: size, height: size }}
    />
  );
}

type BrandProps = {
  size?: number;
  priority?: boolean;
  className?: string;
  nameClassName?: string;
};

export function Brand({
  size = 36,
  priority,
  className,
  nameClassName,
}: BrandProps) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <Logo size={size} priority={priority} />
      <span
        className={cn("text-xl font-semibold tracking-tight", nameClassName)}
      >
        Avenoir
      </span>
    </span>
  );
}
