"use client";

import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { APP_ROUTES } from "@/core/config/app-routes";
import { useHasSession } from "@/features/auth/hooks/use-session";

function OpenAppButton() {
  return (
    <Button
      render={<Link href={APP_ROUTES.dashboard} />}
      nativeButton={false}
    >
      Ouvrir Avenoir
    </Button>
  );
}

export function HeaderAuthActions() {
  const hasSession = useHasSession();

  if (hasSession) {
    return (
      <div className="ml-auto flex items-center lg:ml-0">
        <OpenAppButton />
      </div>
    );
  }

  return (
    <div className="ml-auto flex items-center gap-1 sm:gap-2 lg:ml-0">
      <Button
        variant="ghost"
        render={<Link href={APP_ROUTES.auth.login} />}
        nativeButton={false}
        className="px-2 sm:px-3.5"
      >
        Se connecter
      </Button>
      <Button
        render={<Link href={APP_ROUTES.auth.signup} />}
        nativeButton={false}
      >
        <span className="sm:hidden">S’inscrire</span>
        <span className="hidden sm:inline">Créer un compte</span>
      </Button>
    </div>
  );
}

export function CtaAuthActions() {
  const hasSession = useHasSession();

  if (hasSession) {
    return (
      <div className="mt-8 flex flex-wrap gap-3">
        <OpenAppButton />
      </div>
    );
  }

  return (
    <div className="mt-8 flex flex-wrap gap-3">
      <Button
        render={<Link href={APP_ROUTES.auth.signup} />}
        nativeButton={false}
        className="group"
      >
        Créer un compte
        <HugeiconsIcon
          icon={ArrowRight02Icon}
          className="transition-transform duration-200 ease-apple group-hover:translate-x-0.5"
        />
      </Button>
      <Button
        variant="outline"
        render={<Link href={APP_ROUTES.auth.login} />}
        nativeButton={false}
      >
        Se connecter
      </Button>
    </div>
  );
}
