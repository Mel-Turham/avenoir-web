import { cn } from "@/lib/utils";

type LogoProps = {
  size?: number;
  variant?: "tile" | "mark";
  className?: string;
};

function Sunrise({ className }: { className: string }) {
  return (
    <>
      <path d="M40 63a20 20 0 0 1 40 0z" className={className} />
      <path
        d="M60 36v-9M79.1 43.9l6.4-6.4M40.9 43.9l-6.4-6.4"
        className="fill-none stroke-current"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <rect x="20" y="70" width="80" height="9" rx="4.5" className={className} />
      <rect
        x="40"
        y="85"
        width="40"
        height="7"
        rx="3.5"
        className={className}
        fillOpacity="0.45"
      />
    </>
  );
}

export function Logo({ size = 32, variant = "tile", className }: LogoProps) {
  if (variant === "mark") {
    return (
      <svg
        viewBox="16 15.5 88 88"
        width={size}
        height={size}
        role="img"
        aria-label="Avenoir"
        className={cn("shrink-0 select-none text-primary", className)}
      >
        <Sunrise className="fill-current" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      role="img"
      aria-label="Avenoir"
      className={cn("shrink-0 select-none text-primary-foreground", className)}
    >
      <rect width="120" height="120" rx="27" className="fill-primary" />
      <Sunrise className="fill-current" />
    </svg>
  );
}

type BrandProps = {
  size?: number;
  className?: string;
  nameClassName?: string;
};

export function Brand({ size = 32, className, nameClassName }: BrandProps) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <Logo size={size} />
      <span
        className={cn("text-xl font-semibold tracking-tight", nameClassName)}
      >
        Avenoir
      </span>
    </span>
  );
}
