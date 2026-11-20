import type { Metadata } from "next";
import { APP_ROUTES } from "@/core/config/app-routes";
import { AuthLink } from "@/features/auth/components/auth-parts";
import { AuthSimpleScreen } from "@/features/auth/components/auth-simple-screen";
import { ForgotPasswordForm } from "@/features/auth/components/forgot-password-form";

export const metadata: Metadata = { title: "Mot de passe oublié" };

export default function ForgotPasswordPage() {
  return (
    <AuthSimpleScreen
      title="Mot de passe oublié ?"
      description="Recevez un code pour réinitialiser votre mot de passe."
      footer={
        <AuthLink href={APP_ROUTES.auth.login}>Retour à la connexion</AuthLink>
      }
    >
      <ForgotPasswordForm />
    </AuthSimpleScreen>
  );
}
