import { cn } from "@/lib/utils";

type LogoProps = {
  size?: number;
  variant?: "tile" | "mark";
  className?: string;
};

function Monogram() {
  return (
    <>
      <circle
        cx="52"
        cy="66"
        r="21"
        className="fill-none stroke-current"
        strokeWidth="12"
      />
      <path
        d="M73 45v42"
        className="stroke-current"
        strokeWidth="12"
        strokeLinecap="round"
      />
      <circle cx="90" cy="34" r="7.5" className="fill-current" />
    </>
  );
}

export function Logo({ size = 32, variant = "tile", className }: LogoProps) {
  if (variant === "mark") {
    return (
      <svg
        viewBox="23 24 77 71"
        width={size}
        height={size}
        role="img"
        aria-label="Avenoir"
        className={cn("shrink-0 select-none text-primary", className)}
      >
        <Monogram />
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
      <rect width="120" height="120" rx="28" className="fill-primary" />
      <Monogram />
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
