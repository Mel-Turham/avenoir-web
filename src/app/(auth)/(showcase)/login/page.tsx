import { Suspense } from "react";
import { APP_ROUTES } from "@/core/config/app-routes";
import { AuthLink } from "@/features/auth/components/auth-parts";
import { AuthSimpleScreen } from "@/features/auth/components/auth-simple-screen";
import { LoginForm } from "@/features/auth/components/login-form";
import { OAuthErrorToast } from "@/features/auth/components/oauth-error-toast";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Connexion",
  description:
    "Connectez-vous à Avenoir pour retrouver votre calendrier, vos tâches et votre équipe.",
  path: APP_ROUTES.auth.login,
});

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <AuthSimpleScreen
      title="Connectez-vous à Avenoir"
      description="Connectez-vous pour retrouver vos tâches."
      footer={
        <>
          Vous n’avez pas encore de compte ?{" "}
          <AuthLink href={APP_ROUTES.auth.signup}>Créer un compte</AuthLink>
        </>
      }
    >
      <LoginForm />
      <Suspense>
        <LoginOAuthError searchParams={searchParams} />
      </Suspense>
    </AuthSimpleScreen>
  );
}

async function LoginOAuthError({
  searchParams,
}: Pick<PageProps<"/login">, "searchParams">) {
  const { error } = await searchParams;
  return (
    <OAuthErrorToast error={typeof error === "string" ? error : undefined} />
  );
}
