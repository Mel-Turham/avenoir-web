"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { ApiError } from "@/core/api/api-error";
import { APP_ROUTES } from "@/core/config/app-routes";
import {
  useRequestPasswordReset,
  useVerifyResetCode,
} from "@/features/auth/hooks/use-auth-mutations";
import {
  type OtpFormValues,
  otpSchema,
} from "@/features/auth/schemas/otp-schema";
import { usePasswordResetStore } from "@/features/auth/store/password-reset-store";

const OTP_SLOTS = [0, 1, 2, 3, 4, 5];

export function OtpForm() {
  const router = useRouter();
  const {
    control,
    handleSubmit,
    setError,
    resetField,
    formState: { errors },
  } = useForm<OtpFormValues>({
    resolver: zodResolver(otpSchema),
    mode: "onSubmit",
    defaultValues: { code: "" },
  });
  const email = usePasswordResetStore((s) => s.email);
  const verifyCode = useVerifyResetCode();
  const resendCode = useRequestPasswordReset();

  useEffect(() => {
    if (!email) router.replace(APP_ROUTES.auth.forgotPassword);
  }, [email, router]);

  const onSubmit = handleSubmit(({ code }) => {
    if (!email) return;
    verifyCode.mutate(
      { email, code },
      {
        onSuccess: () => router.push(APP_ROUTES.auth.resetPassword),
        onError: (error) => {
          resetField("code");
          setError("code", {
            type: "server",
            message: ApiError.from(error).message,
          });
        },
      },
    );
  });

  const onResend = () => {
    if (!email) return;
    resendCode.mutate(
      { email },
      {
        onSuccess: () =>
          sileo.success({ title: "Nouveau code envoyé", description: email }),
        onError: (error) =>
          sileo.error({
            title: "Envoi impossible",
            description: ApiError.from(error).message,
          }),
      },
    );
  };

  return (
    <form
      className="flex flex-col items-center gap-4"
      onSubmit={onSubmit}
      noValidate
    >
      <label htmlFor="otp-code" className="sr-only">
        Code à usage unique
      </label>
      <Controller
        control={control}
        name="code"
        render={({ field, fieldState }) => (
          <InputOTP
            id="otp-code"
            maxLength={OTP_SLOTS.length}
            pattern={REGEXP_ONLY_DIGITS}
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            aria-invalid={fieldState.invalid}
            aria-describedby={errors.code ? "otp-code-error" : undefined}
            autoComplete="one-time-code"
          >
            <InputOTPGroup className="gap-1 sm:gap-2">
              {OTP_SLOTS.map((index) => (
                <InputOTPSlot
                  key={index}
                  index={index}
                  aria-invalid={fieldState.invalid}
                  className="size-9 rounded-xl border text-base first:rounded-xl last:rounded-xl sm:size-11 sm:text-lg"
                />
              ))}
            </InputOTPGroup>
          </InputOTP>
        )}
      />
      {errors.code && (
        <FieldError id="otp-code-error" className="text-xs">
          {errors.code.message}
        </FieldError>
      )}
      <Button
        type="submit"
        className="h-10 w-full"
        loading={verifyCode.isPending}
      >
        Vérifier le code
      </Button>
      <Button
        type="button"
        variant="ghost"
        className="h-9 w-full text-muted-foreground"
        loading={resendCode.isPending}
        onClick={onResend}
      >
        Renvoyer le code
      </Button>
    </form>
  );
}
