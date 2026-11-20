import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { APP_ROUTES } from "@/core/config/app-routes";
import { AuthStatusScreen } from "@/features/auth/components/auth-status-screen";

export const metadata: Metadata = { title: "Mot de passe modifié" };

export default function PasswordResetSuccessPage() {
  return (
    <AuthStatusScreen
      status="success"
      title="Mot de passe modifié"
      description="Votre mot de passe a été mis à jour. Vous pouvez maintenant vous connecter."
    >
      <Button
        render={<Link href={APP_ROUTES.auth.login} />}
        nativeButton={false}
        className="h-10 w-full"
      >
        Se connecter
      </Button>
    </AuthStatusScreen>
  );
}
