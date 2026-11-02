"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import {
  type OtpFormValues,
  otpSchema,
} from "@/features/auth/schemas/otp-schema";

const OTP_SLOTS = [0, 1, 2, 3, 4, 5];

export function OtpForm() {
  const router = useRouter();
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<OtpFormValues>({
    resolver: zodResolver(otpSchema),
    mode: "onSubmit",
    defaultValues: { code: "" },
  });

  return (
    <form
      className="flex flex-col items-center gap-4"
      onSubmit={handleSubmit(() => router.push("/dashboard"))}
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
      <Button type="submit" size="lg" className="w-full">
        Vérifier le code
      </Button>
    </form>
  );
}
