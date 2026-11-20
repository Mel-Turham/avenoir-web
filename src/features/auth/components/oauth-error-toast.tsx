"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { sileo } from "sileo";
import { APP_ROUTES } from "@/core/config/app-routes";
import type { OAuthError } from "@/features/auth/types";

const MESSAGES: Record<OAuthError, string> = {
  google_denied: "Vous avez annulé la connexion avec Google.",
  google_expired: "La demande a expiré. Réessayez.",
  google_invalid_state: "La demande n’a pas pu être vérifiée. Réessayez.",
  google_failed: "La connexion avec Google a échoué. Réessayez.",
};

const isOAuthError = (value: string): value is OAuthError => value in MESSAGES;

export function OAuthErrorToast({ error }: { error?: string }) {
  const router = useRouter();
  const shown = useRef(false);

  useEffect(() => {
    if (!error || shown.current) return;
    shown.current = true;
    sileo.error({
      title: "Connexion impossible",
      description: isOAuthError(error)
        ? MESSAGES[error]
        : MESSAGES.google_failed,
    });
    router.replace(APP_ROUTES.auth.login);
  }, [error, router]);

  return null;
}
