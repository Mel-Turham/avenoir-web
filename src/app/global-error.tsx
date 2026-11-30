"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import "./globals.css";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="fr">
      <body className="min-h-svh bg-background font-sans antialiased">
        <main className="flex min-h-svh flex-col items-center justify-center gap-6 px-4 text-center">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Une erreur inattendue est survenue
          </h1>
          <p className="max-w-md text-balance text-muted-foreground">
            L’équipe a été prévenue. Vous pouvez réessayer ou revenir plus tard.
          </p>
          <Button onClick={reset}>Réessayer</Button>
        </main>
      </body>
    </html>
  );
}
