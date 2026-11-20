"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { ApiError, applyFieldErrors } from "@/core/api/api-error";
import { APP_ROUTES, withQuery } from "@/core/config/app-routes";
import {
  AuthLink,
  EmailField,
  GoogleSignIn,
  PasswordField,
} from "@/features/auth/components/auth-parts";
import { useSignIn } from "@/features/auth/hooks/use-auth-mutations";
import { postAuthRedirect } from "@/features/auth/lib/post-auth-redirect";
import {
  type LoginFormValues,
  loginSchema,
} from "@/features/auth/schemas/login-schema";

const LEGAL_LINK =
  "font-medium text-foreground underline underline-offset-4 hover:text-primary";

export function LoginForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: "onBlur",
    defaultValues: { email: "", password: "" },
  });
  const signIn = useSignIn();

  const onSubmit = handleSubmit((values) =>
    signIn.mutate(values, {
      onSuccess: () => router.replace(postAuthRedirect()),
      onError: (error) => {
        const apiError = ApiError.from(error);
        if (apiError.status === 403) {
          router.push(
            withQuery(APP_ROUTES.auth.verifyEmail, { email: values.email }),
          );
          return;
        }
        if (apiError.status === 401) {
          setError("password", { type: "server", message: apiError.message });
          return;
        }
        if (applyFieldErrors(apiError, setError, ["email", "password"])) return;
        sileo.error({
          title: "Connexion impossible",
          description: apiError.message,
        });
      },
    }),
  );

  return (
    <form onSubmit={onSubmit} noValidate>
      <FieldGroup className="gap-4">
        <GoogleSignIn />
        <EmailField
          id="email"
          error={errors.email?.message}
          {...register("email")}
        />
        <PasswordField
          id="password"
          label="Mot de passe"
          autoComplete="current-password"
          placeholder="Votre mot de passe"
          error={errors.password?.message}
          labelAction={
            <span className="text-xs">
              <AuthLink href={APP_ROUTES.auth.forgotPassword}>
                Mot de passe oublié ?
              </AuthLink>
            </span>
          }
          {...register("password")}
        />
        <Button
          type="submit"
          className="h-10 w-full"
          loading={signIn.isPending}
        >
          Se connecter
        </Button>
        <p className="text-center text-xs leading-5 text-muted-foreground">
          En continuant, vous acceptez nos{" "}
          <Link href="/terms" className={LEGAL_LINK}>
            Conditions d’utilisation
          </Link>{" "}
          et notre{" "}
          <Link href="/privacy" className={LEGAL_LINK}>
            Politique de confidentialité
          </Link>
          .
        </p>
      </FieldGroup>
    </form>
  );
}
