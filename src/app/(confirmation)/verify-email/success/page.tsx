import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AuthStatusScreen } from "@/features/auth/components/auth-status-screen";

export const metadata: Metadata = { title: "Email vérifié" };

export default function VerifyEmailSuccessPage() {
  return (
    <AuthStatusScreen
      status="success"
      title="Votre email est vérifié"
      description="Votre adresse est confirmée. Vous pouvez maintenant vous connecter."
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
