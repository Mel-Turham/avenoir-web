import type { Metadata } from "next";
import { AuthLink } from "@/features/auth/components/auth-parts";
import { AuthSimpleScreen } from "@/features/auth/components/auth-simple-screen";
import { SignupForm } from "@/features/auth/components/signup-form";

export const metadata: Metadata = { title: "Créer un compte" };

export default function SignupPage() {
  return (
    <AuthSimpleScreen
      title="Créez votre compte Avenoir"
      description="Organisez vos tâches avec Avenoir."
      footer={
        <>
          Vous avez déjà un compte ?{" "}
          <AuthLink href="/login">Se connecter</AuthLink>
        </>
      }
    >
      <SignupForm />
    </AuthSimpleScreen>
  );
}
