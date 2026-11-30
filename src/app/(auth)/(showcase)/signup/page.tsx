import { APP_ROUTES } from "@/core/config/app-routes";
import { AuthLink } from "@/features/auth/components/auth-parts";
import { AuthSimpleScreen } from "@/features/auth/components/auth-simple-screen";
import { SignupForm } from "@/features/auth/components/signup-form";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Créer un compte",
  description:
    "Créez votre compte Avenoir et organisez votre semaine, vos tâches et votre équipe.",
  path: APP_ROUTES.auth.signup,
});

export default function SignupPage() {
  return (
    <AuthSimpleScreen
      title="Créez votre compte Avenoir"
      description="Organisez vos tâches avec Avenoir."
      footer={
        <>
          Vous avez déjà un compte ?{" "}
          <AuthLink href={APP_ROUTES.auth.login}>Se connecter</AuthLink>
        </>
      }
    >
      <SignupForm />
    </AuthSimpleScreen>
  );
}
