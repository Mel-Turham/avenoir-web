import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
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
        size="lg"
        render={<Link href="/login" />}
        nativeButton={false}
        className="w-full"
      >
        Se connecter
      </Button>
    </AuthStatusScreen>
  );
}
