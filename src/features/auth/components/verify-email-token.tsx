"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { sileo } from "sileo";
import { ApiError } from "@/core/api/api-error";
import { APP_ROUTES } from "@/core/config/app-routes";
import { AuthLink } from "@/features/auth/components/auth-parts";
import { AuthStatusScreen } from "@/features/auth/components/auth-status-screen";
import { ResendVerificationForm } from "@/features/auth/components/resend-verification-form";
import { useVerifyEmail } from "@/features/auth/hooks/use-auth-mutations";

export function VerifyEmailToken({ token }: { token: string }) {
  const router = useRouter();
  const verifyEmail = useVerifyEmail();
  const { mutate } = verifyEmail;
  const sentToken = useRef<string | null>(null);

  useEffect(() => {
    if (sentToken.current === token) return;
    sentToken.current = token;
    mutate(token, {
      onSuccess: ({ user }) => {
        sileo.success({
          title: "Email vérifié",
          description: `Bienvenue sur Avenoir, ${user.name ?? user.email}`,
        });
        router.replace(APP_ROUTES.dashboard);
      },
    });
  }, [token, mutate, router]);

  if (verifyEmail.isError) {
    return (
      <AuthStatusScreen
        status="mail"
        title="Lien invalide ou expiré"
        description={`${ApiError.from(verifyEmail.error).message}. Saisissez votre adresse pour recevoir un nouveau lien.`}
        footer={
          <AuthLink href={APP_ROUTES.auth.login}>
            Retour à la connexion
          </AuthLink>
        }
      >
        <ResendVerificationForm />
      </AuthStatusScreen>
    );
  }

  return (
    <AuthStatusScreen
      status="mail"
      title="Vérification en cours"
      description="Nous confirmons votre adresse email, un instant…"
    />
  );
}
