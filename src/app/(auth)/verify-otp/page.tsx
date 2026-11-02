import type { Metadata } from "next";
import { AuthLink } from "@/features/auth/components/auth-parts";
import { AuthSimpleScreen } from "@/features/auth/components/auth-simple-screen";
import { OtpForm } from "@/features/auth/components/otp-form";

export const metadata: Metadata = { title: "Vérification en deux étapes" };

export default function VerifyOtpPage() {
  return (
    <AuthSimpleScreen
      title="Vérification en deux étapes"
      description="Saisissez le code à 6 chiffres reçu."
      footer={<AuthLink href="/login">Retour à la connexion</AuthLink>}
    >
      <OtpForm />
    </AuthSimpleScreen>
  );
}
