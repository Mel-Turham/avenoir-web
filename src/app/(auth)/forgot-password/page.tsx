import type { Metadata } from "next";
import { AuthLink } from "@/features/auth/components/auth-parts";
import { AuthSimpleScreen } from "@/features/auth/components/auth-simple-screen";
import { ForgotPasswordForm } from "@/features/auth/components/forgot-password-form";

export const metadata: Metadata = { title: "Mot de passe oublié" };

export default function ForgotPasswordPage() {
  return (
    <AuthSimpleScreen
      title="Mot de passe oublié ?"
      description="Recevez un lien pour réinitialiser votre mot de passe."
      footer={<AuthLink href="/login">Retour à la connexion</AuthLink>}
    >
      <ForgotPasswordForm />
    </AuthSimpleScreen>
  );
}
