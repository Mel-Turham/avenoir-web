"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import {
  AuthLink,
  EmailField,
  GoogleSignIn,
  PasswordField,
} from "@/features/auth/components/auth-parts";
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
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: "onBlur",
    defaultValues: { email: "", password: "" },
  });

  return (
    <form onSubmit={handleSubmit(() => router.push("/dashboard"))}>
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
              <AuthLink href="/forgot-password">Mot de passe oublié ?</AuthLink>
            </span>
          }
          {...register("password")}
        />
        <Button type="submit" size="lg" className="w-full">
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
