import Link from "next/link";
import type { ReactNode } from "react";
import { APP_ROUTES } from "@/core/config/app-routes";
import { SiteFooter } from "@/features/landing/components/site-footer";
import { SiteHeader } from "@/features/landing/components/site-header";
import { LegalToc } from "@/features/legal/components/legal-toc";
import { LEGAL } from "@/features/legal/legal.constants";
import { cn } from "@/lib/utils";

export type LegalSection = {
  id: string;
  title: string;
  body: ReactNode;
};

export type LegalLang = "fr" | "en";

const DOCUMENTS = [
  { href: APP_ROUTES.privacy, label: "Politique de confidentialité" },
  { href: APP_ROUTES.privacyEn, label: "Privacy Policy (English)" },
  { href: APP_ROUTES.terms, label: "Conditions d’utilisation" },
];

const LABELS = {
  fr: {
    documents: "Documents légaux",
    updated: "Dernière mise à jour :",
    summary: "En bref",
    toc: "Sommaire",
    section: "Section",
  },
  en: {
    documents: "Legal documents",
    updated: "Last updated:",
    summary: "At a glance",
    toc: "Contents",
    section: "Section",
  },
} as const;

export function LegalDocument({
  current,
  title,
  intro,
  summary,
  sections,
  lang = "fr",
  updatedAt = LEGAL.updatedAt,
}: {
  lang?: LegalLang;
  updatedAt?: string;
  current: string;
  title: string;
  intro: ReactNode;
  summary?: ReactNode;
  sections: LegalSection[];
}) {
  const t = LABELS[lang];
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div
          lang={lang}
          className="mx-auto max-w-[86rem] px-4 py-14 sm:px-6 lg:py-20"
        >
          <nav
            aria-label={t.documents}
            className="flex flex-wrap gap-2 text-sm"
          >
            {DOCUMENTS.map((doc) => (
              <Link
                key={doc.href}
                href={doc.href}
                aria-current={doc.href === current ? "page" : undefined}
                className={cn(
                  "rounded-full border px-3 py-1 transition-colors",
                  doc.href === current
                    ? "border-foreground/15 bg-muted font-medium text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {doc.label}
              </Link>
            ))}
          </nav>

          <header className="mt-10 max-w-3xl">
            <h1 className="text-4xl leading-[1.05] font-semibold tracking-[-0.035em] sm:text-5xl">
              {title}
            </h1>
            <p className="mt-4 font-mono text-xs text-muted-foreground">
              {t.updated}{" "}
              <time dateTime={LEGAL.updatedAtIso}>{updatedAt}</time>
            </p>
            <div className="mt-6 grid gap-4 text-base leading-7 text-muted-foreground">
              {intro}
            </div>
          </header>

          {summary && (
            <aside className="surface-shell mt-10 max-w-3xl">
              <div className="surface-card p-6 sm:p-8">
                <p className="text-sm font-semibold">{t.summary}</p>
                <div className="mt-3 text-sm leading-6 text-muted-foreground">
                  {summary}
                </div>
              </div>
            </aside>
          )}

          <div className="mt-14 grid gap-12 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-20">
            <LegalToc
              label={t.toc}
              sections={sections.map(({ id, title }) => ({ id, title }))}
            />

            <div className="max-w-3xl">
              {sections.map((section, index) => (
                <section
                  key={section.id}
                  id={section.id}
                  aria-labelledby={`${section.id}-title`}
                  className="scroll-mt-24 border-t py-12 first:border-t-0 first:pt-0 lg:py-14"
                >
                  <p className="font-mono text-xs tracking-[0.12em] text-primary uppercase tabular-nums">
                    {t.section} {String(index + 1).padStart(2, "0")}
                  </p>
                  <h2
                    id={`${section.id}-title`}
                    className="mt-3 text-3xl leading-tight font-semibold tracking-[-0.03em] text-foreground text-balance sm:text-[2rem]"
                  >
                    {section.title}
                  </h2>
                  <div className="mt-6 grid gap-4 text-base leading-7 text-muted-foreground">
                    {section.body}
                  </div>
                </section>
              ))}
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

export function LegalSubheading({ children }: { children: ReactNode }) {
  return (
    <h3 className="mt-6 flex items-center gap-3 text-lg font-semibold tracking-[-0.015em] text-foreground first:mt-0">
      <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
      {children}
    </h3>
  );
}

export function LegalList({ children }: { children: ReactNode }) {
  return (
    <ul className="grid list-disc gap-2 pl-5 marker:text-muted-foreground/60">
      {children}
    </ul>
  );
}

export function LegalTerm({ children }: { children: ReactNode }) {
  return <strong className="font-medium text-foreground">{children}</strong>;
}

export function LegalTable({
  head,
  rows,
}: {
  head: [string, string];
  rows: [ReactNode, ReactNode][];
}) {
  return (
    <div className="overflow-x-auto rounded-xl border">
      <table className="w-full text-left text-sm leading-6">
        <thead className="bg-muted/50 text-foreground">
          <tr>
            <th scope="col" className="w-1/3 px-4 py-2.5 font-medium">
              {head[0]}
            </th>
            <th scope="col" className="px-4 py-2.5 font-medium">
              {head[1]}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map(([label, value], index) => (
            <tr key={index} className="align-top">
              <th
                scope="row"
                className="px-4 py-3 font-medium text-foreground"
              >
                {label}
              </th>
              <td className="px-4 py-3">{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function LegalMail({ address }: { address: string }) {
  return (
    <a
      href={`mailto:${address}`}
      className="font-medium text-foreground underline underline-offset-4 decoration-foreground/30 transition-colors hover:decoration-foreground"
    >
      {address}
    </a>
  );
}

export function LegalLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  const external = href.startsWith("http");
  const className =
    "font-medium text-foreground underline underline-offset-4 decoration-foreground/30 transition-colors hover:decoration-foreground";
  if (external) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}
