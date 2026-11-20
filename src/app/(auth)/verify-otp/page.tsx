import type { Metadata } from "next";
import { APP_ROUTES } from "@/core/config/app-routes";
import { AuthLink } from "@/features/auth/components/auth-parts";
import { AuthSimpleScreen } from "@/features/auth/components/auth-simple-screen";
import { OtpForm } from "@/features/auth/components/otp-form";

export const metadata: Metadata = { title: "Code de vérification" };

export default function VerifyOtpPage() {
  return (
    <AuthSimpleScreen
      title="Vérifiez votre email"
      description="Saisissez le code à 6 chiffres reçu par email. Il expire après 10 minutes."
      footer={
        <AuthLink href={APP_ROUTES.auth.login}>Retour à la connexion</AuthLink>
      }
    >
      <OtpForm />
    </AuthSimpleScreen>
  );
}
