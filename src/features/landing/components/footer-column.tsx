import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";

export type FooterLink = { href: string; label: string };

type FooterColumnProps = {
  title: string;
  links: readonly FooterLink[];
};

export function FooterColumn({ title, links }: FooterColumnProps) {
  return (
    <div>
      <p className="inline-flex flex-col gap-2.5 text-[15px] font-semibold tracking-tight">
        {title}
        <span
          aria-hidden="true"
          className="h-0.5 w-full rounded-full bg-linear-to-r from-system-blue to-system-blue/30"
        />
      </p>
      <ul className="mt-4 grid gap-2.5 text-[15px] text-foreground/75">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="group inline-flex items-center gap-1 rounded-sm transition-colors duration-200 ease-apple hover:text-foreground"
            >
              {link.label}
              <HugeiconsIcon
                icon={ArrowRight01Icon}
                className="size-3.5 -translate-x-1 text-system-blue opacity-0 transition-[opacity,translate] duration-200 ease-apple group-hover:translate-x-0 group-hover:opacity-100"
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
