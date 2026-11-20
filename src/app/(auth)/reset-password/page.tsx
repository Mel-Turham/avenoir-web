import type { Metadata } from "next";
import { APP_ROUTES } from "@/core/config/app-routes";
import { AuthLink } from "@/features/auth/components/auth-parts";
import { AuthSimpleScreen } from "@/features/auth/components/auth-simple-screen";
import { ResetPasswordForm } from "@/features/auth/components/reset-password-form";

export const metadata: Metadata = { title: "Nouveau mot de passe" };

export default function ResetPasswordPage() {
  return (
    <AuthSimpleScreen
      title="Nouveau mot de passe"
      description="Choisissez un nouveau mot de passe."
      footer={
        <AuthLink href={APP_ROUTES.auth.login}>Retour à la connexion</AuthLink>
      }
    >
      <ResetPasswordForm />
    </AuthSimpleScreen>
  );
}
