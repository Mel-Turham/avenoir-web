import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { AuthLink } from "@/features/auth/components/auth-parts";
import { AuthStatusScreen } from "@/features/auth/components/auth-status-screen";
import { ResendVerificationForm } from "@/features/auth/components/resend-verification-form";

export const metadata: Metadata = { title: "Vérification de l’email" };

export default function VerifyEmailPage({
  searchParams,
}: PageProps<"/verify-email">) {
  return (
    <Suspense fallback={<Skeleton className="h-72 w-full max-w-sm" />}>
      <VerifyEmailContent searchParams={searchParams} />
    </Suspense>
  );
}

async function VerifyEmailContent({
  searchParams,
}: Pick<PageProps<"/verify-email">, "searchParams">) {
  const { email: rawEmail } = await searchParams;
  const email = typeof rawEmail === "string" ? rawEmail : undefined;

  return (
    <AuthStatusScreen
      status="mail"
      title="Vérifiez votre email"
      description={
        <>
          {email ? (
            <>
              Nous avons envoyé un lien d’activation à
              <span className="block font-medium wrap-anywhere text-foreground">
                {email}
              </span>
            </>
          ) : (
            "Nous avons envoyé un lien d’activation à l’adresse de votre compte."
          )}{" "}
          Pensez à vérifier vos courriers indésirables.
        </>
      }
      footer={<AuthLink href="/login">Retour à la connexion</AuthLink>}
    >
      <ResendVerificationForm initialEmail={email} />
    </AuthStatusScreen>
  );
}
