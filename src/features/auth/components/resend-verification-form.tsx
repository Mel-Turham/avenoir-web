"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { ApiError } from "@/core/api/api-error";
import { EmailField } from "@/features/auth/components/auth-parts";
import { useResendVerificationEmail } from "@/features/auth/hooks/use-auth-mutations";
import {
  type ForgotPasswordFormValues,
  forgotPasswordSchema,
} from "@/features/auth/schemas/forgot-password-schema";

export function ResendVerificationForm({
  initialEmail = "",
}: {
  initialEmail?: string;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    mode: "onBlur",
    defaultValues: { email: initialEmail },
  });
  const resend = useResendVerificationEmail();

  const onSubmit = handleSubmit(({ email }) =>
    resend.mutate(
      { email },
      {
        onSuccess: () =>
          sileo.success({
            title: "Email de confirmation renvoyé",
            description: email,
          }),
        onError: (error) =>
          sileo.error({
            title: "Envoi impossible",
            description: ApiError.from(error).message,
          }),
      },
    ),
  );

  return (
    <form onSubmit={onSubmit} noValidate>
      <FieldGroup className="gap-4">
        {!initialEmail && (
          <EmailField
            id="verification-email"
            error={errors.email?.message}
            {...register("email")}
          />
        )}
        <Button
          type="submit"
          variant="outline"
          className="h-10 w-full"
          loading={resend.isPending}
        >
          Renvoyer l’email de confirmation
        </Button>
      </FieldGroup>
    </form>
  );
}
