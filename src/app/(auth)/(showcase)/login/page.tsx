import type { Metadata } from "next";
import { AuthLink } from "@/features/auth/components/auth-parts";
import { AuthSimpleScreen } from "@/features/auth/components/auth-simple-screen";
import { LoginForm } from "@/features/auth/components/login-form";

export const metadata: Metadata = { title: "Connexion" };

export default function LoginPage() {
  return (
    <AuthSimpleScreen
      title="Connectez-vous à Avenoir"
      description="Connectez-vous pour retrouver vos tâches."
      footer={
        <>
          Vous n’avez pas encore de compte ?{" "}
          <AuthLink href="/signup">Créer un compte</AuthLink>
        </>
      }
    >
      <LoginForm />
    </AuthSimpleScreen>
  );
}
