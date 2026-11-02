"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldError, FieldGroup } from "@/components/ui/field";
import {
  EmailField,
  GoogleSignIn,
  PasswordField,
} from "@/features/auth/components/auth-parts";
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
    formState: { errors },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    mode: "onBlur",
    defaultValues: { email: "", password: "", termsAccepted: false },
  });
  const password = useWatch({ control, name: "password" });

  return (
    <form
      onSubmit={handleSubmit(({ email }) =>
        router.push(`/verify-email?email=${encodeURIComponent(email)}`),
      )}
    >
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
        <Button type="submit" size="lg" className="w-full">
          Créer mon compte
        </Button>
      </FieldGroup>
    </form>
  );
}
