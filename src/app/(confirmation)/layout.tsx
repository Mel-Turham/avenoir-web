import Link from "next/link";
import { ViewTransition } from "react";
import { Brand } from "@/components/brand/logo";

export default function ConfirmationLayout({ children }: LayoutProps<"/">) {
  return (
    <ViewTransition>
      <div className="flex min-h-svh flex-col bg-background">
        <header className="flex justify-center px-4 pt-8">
          <Link href="/" aria-label="Avenoir, accueil" className="rounded-xl">
            <Brand size={32} nameClassName="text-lg" priority />
          </Link>
        </header>
        <main className="flex flex-1 items-center justify-center px-4 pt-8 pb-24">
          {children}
        </main>
      </div>
    </ViewTransition>
  );
}
