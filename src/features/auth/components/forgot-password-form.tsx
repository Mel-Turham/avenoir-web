"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { ApiError, applyFieldErrors } from "@/core/api/api-error";
import { APP_ROUTES } from "@/core/config/app-routes";
import { EmailField } from "@/features/auth/components/auth-parts";
import { useRequestPasswordReset } from "@/features/auth/hooks/use-auth-mutations";
import {
  type ForgotPasswordFormValues,
  forgotPasswordSchema,
} from "@/features/auth/schemas/forgot-password-schema";

export function ForgotPasswordForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    mode: "onBlur",
    defaultValues: { email: "" },
  });
  const requestReset = useRequestPasswordReset();

  const onSubmit = handleSubmit(({ email }) =>
    requestReset.mutate(
      { email },
      {
        onSuccess: () => router.push(APP_ROUTES.auth.verifyOtp),
        onError: (error) => {
          if (applyFieldErrors(error, setError, ["email"])) return;
          sileo.error({
            title: "Envoi impossible",
            description: ApiError.from(error).message,
          });
        },
      },
    ),
  );

  return (
    <form onSubmit={onSubmit} noValidate>
      <FieldGroup className="gap-4">
        <EmailField
          id="recovery-email"
          error={errors.email?.message}
          {...register("email")}
        />
        <Button
          type="submit"
          className="h-10 w-full"
          loading={requestReset.isPending}
        >
          Envoyer le code de réinitialisation
        </Button>
      </FieldGroup>
    </form>
  );
}
