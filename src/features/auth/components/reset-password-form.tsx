"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { PasswordField } from "@/features/auth/components/auth-parts";
import {
  type ResetPasswordFormValues,
  resetPasswordSchema,
} from "@/features/auth/schemas/reset-password-schema";

export function ResetPasswordForm() {
  const router = useRouter();
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    mode: "onBlur",
    defaultValues: { password: "", confirmPassword: "" },
  });
  const password = useWatch({ control, name: "password" });

  return (
    <form onSubmit={handleSubmit(() => router.push("/reset-password/success"))}>
      <FieldGroup className="gap-4">
        <PasswordField
          id="new-password"
          label="Nouveau mot de passe"
          autoComplete="new-password"
          placeholder="Choisissez un mot de passe"
          strengthOf={password}
          error={errors.password?.message}
          {...register("password")}
        />
        <PasswordField
          id="confirm-password"
          label="Confirmer le mot de passe"
          autoComplete="new-password"
          placeholder="Saisissez-le à nouveau"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />
        <Button type="submit" size="lg" className="w-full">
          Réinitialiser le mot de passe
        </Button>
      </FieldGroup>
    </form>
  );
}
