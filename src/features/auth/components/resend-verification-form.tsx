"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { EmailField } from "@/features/auth/components/auth-parts";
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

  return (
    <form
      onSubmit={handleSubmit(({ email }) =>
        sileo.success({
          title: "Email de confirmation renvoyé",
          description: email,
        }),
      )}
    >
      <FieldGroup className="gap-4">
        {!initialEmail && (
          <EmailField
            id="verification-email"
            error={errors.email?.message}
            {...register("email")}
          />
        )}
        <Button type="submit" size="lg" variant="outline" className="w-full">
          Renvoyer l’email de confirmation
        </Button>
      </FieldGroup>
    </form>
  );
}
