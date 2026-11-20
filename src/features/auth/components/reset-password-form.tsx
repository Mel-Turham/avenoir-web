"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { ApiError, applyFieldErrors } from "@/core/api/api-error";
import { APP_ROUTES } from "@/core/config/app-routes";
import { PasswordField } from "@/features/auth/components/auth-parts";
import { useResetPassword } from "@/features/auth/hooks/use-auth-mutations";
import {
  type ResetPasswordFormValues,
  resetPasswordSchema,
} from "@/features/auth/schemas/reset-password-schema";
import { usePasswordResetStore } from "@/features/auth/store/password-reset-store";

export function ResetPasswordForm() {
  const router = useRouter();
  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    mode: "onBlur",
    defaultValues: { password: "", confirmPassword: "" },
  });
  const password = useWatch({ control, name: "password" });
  const resetToken = usePasswordResetStore((s) => s.resetToken);
  const resetPassword = useResetPassword();
  const done = resetPassword.isSuccess;

  useEffect(() => {
    if (!resetToken && !done) router.replace(APP_ROUTES.auth.forgotPassword);
  }, [resetToken, done, router]);

  const onSubmit = handleSubmit(({ password }) => {
    if (!resetToken) return;
    resetPassword.mutate(
      { resetToken, password },
      {
        onSuccess: () => router.replace(APP_ROUTES.auth.resetPasswordSuccess),
        onError: (error) => {
          if (applyFieldErrors(error, setError, ["password"])) return;
          const apiError = ApiError.from(error);
          sileo.error({
            title: "Réinitialisation impossible",
            description: apiError.message,
          });
          if (apiError.status === 400)
            router.replace(APP_ROUTES.auth.forgotPassword);
        },
      },
    );
  });

  return (
    <form onSubmit={onSubmit} noValidate>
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
        <Button
          type="submit"
          className="h-10 w-full"
          loading={resetPassword.isPending}
        >
          Réinitialiser le mot de passe
        </Button>
      </FieldGroup>
    </form>
  );
}
