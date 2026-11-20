"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { ApiError, applyFieldErrors } from "@/core/api/api-error";
import { APP_ROUTES, withQuery } from "@/core/config/app-routes";
import {
  EmailField,
  GoogleSignIn,
  PasswordField,
} from "@/features/auth/components/auth-parts";
import { useSignUp } from "@/features/auth/hooks/use-auth-mutations";
import {
  type SignupFormValues,
  signupSchema,
} from "@/features/auth/schemas/signup-schema";

const LEGAL_LINK =
  "font-medium text-foreground underline underline-offset-4 hover:text-primary";

export function SignupForm() {
  const router = useRouter();
  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    mode: "onBlur",
    defaultValues: { email: "", password: "", termsAccepted: false },
  });
  const password = useWatch({ control, name: "password" });
  const signUp = useSignUp();

  const onSubmit = handleSubmit(({ email, password }) =>
    signUp.mutate(
      { email, password },
      {
        onSuccess: (user) =>
          router.push(
            withQuery(APP_ROUTES.auth.verifyEmail, { email: user.email }),
          ),
        onError: (error) => {
          const apiError = ApiError.from(error);
          if (apiError.status === 409) {
            setError("email", { type: "server", message: apiError.message });
            return;
          }
          if (applyFieldErrors(apiError, setError, ["email", "password"]))
            return;
          sileo.error({
            title: "Inscription impossible",
            description: apiError.message,
          });
        },
      },
    ),
  );

  return (
    <form onSubmit={onSubmit} noValidate>
      <FieldGroup className="gap-4">
        <GoogleSignIn />
        <EmailField
          id="signup-email"
          error={errors.email?.message}
          {...register("email")}
        />
        <PasswordField
          id="signup-password"
          label="Mot de passe"
          autoComplete="new-password"
          placeholder="Choisissez un mot de passe"
          strengthOf={password}
          error={errors.password?.message}
          {...register("password")}
        />
        <div className="grid gap-2">
          <div className="flex items-start gap-2.5">
            <Controller
              name="termsAccepted"
              control={control}
              render={({ field }) => (
                <Checkbox
                  id="signup-terms"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  onBlur={field.onBlur}
                  aria-labelledby="signup-terms-description"
                  aria-invalid={errors.termsAccepted ? true : undefined}
                  aria-describedby={
                    errors.termsAccepted ? "signup-terms-error" : undefined
                  }
                  className="mt-0.5"
                />
              )}
            />
            <p
              id="signup-terms-description"
              className="text-xs leading-5 text-muted-foreground"
            >
              J’accepte les{" "}
              <Link href="/terms" className={LEGAL_LINK}>
                Conditions d’utilisation
              </Link>{" "}
              et la{" "}
              <Link href="/privacy" className={LEGAL_LINK}>
                Politique de confidentialité
              </Link>
              .
            </p>
          </div>
          {errors.termsAccepted && (
            <FieldError id="signup-terms-error" className="text-xs">
              {errors.termsAccepted.message}
            </FieldError>
          )}
        </div>
        <Button
          type="submit"
          className="h-10 w-full"
          loading={signUp.isPending}
        >
          Créer mon compte
        </Button>
      </FieldGroup>
    </form>
  );
}
