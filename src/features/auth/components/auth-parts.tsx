"use client";

import { EyeIcon, EyeOffIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { type ComponentProps, type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authApi } from "@/features/auth/api/auth.api";
import { GoogleMark } from "@/features/auth/components/google-mark";
import { PasswordStrengthMeter } from "@/features/auth/components/password-strength-meter";
import {
  getPasswordStrength,
  PASSWORD_HINT,
} from "@/features/auth/lib/password-strength";

export function AuthLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="font-medium text-primary underline-offset-4 hover:underline"
    >
      {children}
    </Link>
  );
}

export function GoogleSignIn() {
  const [redirecting, setRedirecting] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        className="h-10 w-full gap-2.5"
        loading={redirecting}
        onClick={() => {
          setRedirecting(true);
          window.location.assign(authApi.googleSignInUrl());
        }}
      >
        <GoogleMark />
        Continuer avec Google
      </Button>
      <FieldSeparator className="my-0 *:data-[slot=field-separator-content]:bg-background">
        ou
      </FieldSeparator>
    </>
  );
}

type AuthFieldProps = ComponentProps<"input"> & {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  labelAction?: ReactNode;
};

function fieldA11y(id: string, error?: string, hint?: string) {
  return {
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : hint ? `${id}-hint` : undefined,
  };
}

function FieldShell({
  id,
  label,
  error,
  hint,
  labelAction,
  children,
}: Pick<AuthFieldProps, "id" | "label" | "error" | "hint" | "labelAction"> & {
  children: ReactNode;
}) {
  return (
    <Field data-invalid={Boolean(error)} className="gap-2">
      <div className="flex items-center justify-between gap-3">
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        {labelAction}
      </div>
      {children}
      {error ? (
        <FieldError id={`${id}-error`} className="text-xs">
          {error}
        </FieldError>
      ) : (
        hint && (
          <FieldDescription id={`${id}-hint`} className="text-xs">
            {hint}
          </FieldDescription>
        )
      )}
    </Field>
  );
}

export function EmailField({
  id,
  error,
  ...inputProps
}: Omit<AuthFieldProps, "label" | "hint" | "labelAction">) {
  return (
    <FieldShell id={id} label="Adresse email" error={error}>
      <Input
        id={id}
        type="email"
        autoComplete="email"
        placeholder="vous@exemple.com"
        {...fieldA11y(id, error)}
        {...inputProps}
      />
    </FieldShell>
  );
}

export function PasswordField({
  id,
  label,
  error,
  hint,
  labelAction,
  strengthOf,
  ...inputProps
}: AuthFieldProps & { strengthOf?: string }) {
  const [visible, setVisible] = useState(false);
  const strength = strengthOf ? getPasswordStrength(strengthOf) : null;
  const helper =
    strengthOf === undefined ? hint : (strength?.tip ?? PASSWORD_HINT);

  return (
    <FieldShell
      id={id}
      label={label}
      error={error}
      hint={helper}
      labelAction={labelAction}
    >
      <div className="relative">
        <Input
          id={id}
          type={visible ? "text" : "password"}
          className="pr-11 [&::-ms-reveal]:hidden"
          {...fieldA11y(id, error, helper)}
          {...inputProps}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={
            visible ? "Masquer le mot de passe" : "Afficher le mot de passe"
          }
          aria-pressed={visible}
          onClick={() => setVisible((v) => !v)}
          className="absolute inset-y-1 right-1 h-auto text-muted-foreground"
        >
          <HugeiconsIcon icon={visible ? EyeOffIcon : EyeIcon} />
        </Button>
      </div>
      <AnimatePresence initial={false}>
        {strength && (
          <motion.div
            initial={{ height: 0, opacity: 0, marginTop: -8 }}
            animate={{ height: "auto", opacity: 1, marginTop: 0 }}
            exit={{ height: 0, opacity: 0, marginTop: -8 }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            className="overflow-hidden"
          >
            <PasswordStrengthMeter level={strength.level} />
          </motion.div>
        )}
      </AnimatePresence>
    </FieldShell>
  );
}
