import type { Metadata } from "next";
import { APP_ROUTES } from "@/core/config/app-routes";
import { AuthLink } from "@/features/auth/components/auth-parts";
import { AuthStatusScreen } from "@/features/auth/components/auth-status-screen";

export const metadata: Metadata = { title: "Vérifiez votre boîte email" };

export default function ForgotPasswordSentPage() {
  return (
    <AuthStatusScreen
      status="mail"
      title="Vérifiez votre boîte email"
      description="Si un compte correspond à cette adresse, un lien de réinitialisation vous a été envoyé. Il est à usage unique et expire après un délai limité."
      footer={
        <AuthLink href={APP_ROUTES.auth.login}>Retour à la connexion</AuthLink>
      }
    />
  );
}
