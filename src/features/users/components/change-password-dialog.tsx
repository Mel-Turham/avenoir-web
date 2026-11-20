"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";
import { ApiError, applyFieldErrors } from "@/core/api/api-error";
import { PasswordField } from "@/features/auth/components/auth-parts";
import { useChangePassword } from "@/features/users/hooks/use-user-mutations";
import {
  type ChangePasswordFormValues,
  changePasswordSchema,
} from "@/features/users/schemas/account-schemas";

export function ChangePasswordDialog({
  open,
  onOpenChange,
  hasPassword,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  hasPassword: boolean;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {hasPassword
              ? "Changer le mot de passe"
              : "Définir un mot de passe"}
          </DialogTitle>
          <DialogDescription>
            {hasPassword
              ? "Vos autres sessions seront déconnectées."
              : "Vous pourrez aussi vous connecter avec votre email."}
          </DialogDescription>
        </DialogHeader>
        {open && (
          <ChangePasswordForm
            hasPassword={hasPassword}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function ChangePasswordForm({
  hasPassword,
  onDone,
}: {
  hasPassword: boolean;
  onDone: () => void;
}) {
  const changePassword = useChangePassword();
  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema(hasPassword)),
    mode: "onBlur",
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });
  const newPassword = useWatch({ control, name: "newPassword" });

  const onSubmit = handleSubmit(({ currentPassword, newPassword }) =>
    changePassword.mutate(
      {
        newPassword,
        ...(hasPassword ? { currentPassword } : {}),
      },
      {
        onSuccess: () => {
          sileo.success({ title: "Mot de passe mis à jour" });
          onDone();
        },
        onError: (error) => {
          const apiError = ApiError.from(error);
          if (apiError.status === 400) {
            setError("currentPassword", {
              type: "server",
              message: apiError.message,
            });
            return;
          }
          if (applyFieldErrors(apiError, setError, ["newPassword"])) return;
          sileo.error({
            title: "Modification impossible",
            description: apiError.message,
          });
        },
      },
    ),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6">
      <FieldGroup className="gap-4">
        {hasPassword && (
          <PasswordField
            id="current-password"
            label="Mot de passe actuel"
            autoComplete="current-password"
            error={errors.currentPassword?.message}
            {...register("currentPassword")}
          />
        )}
        <PasswordField
          id="new-password"
          label="Nouveau mot de passe"
          autoComplete="new-password"
          strengthOf={newPassword}
          error={errors.newPassword?.message}
          {...register("newPassword")}
        />
        <PasswordField
          id="confirm-password"
          label="Confirmer le mot de passe"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />
      </FieldGroup>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          Annuler
        </Button>
        <Button
          type="submit"
          className="min-w-32"
          loading={changePassword.isPending}
        >
          Enregistrer
        </Button>
      </DialogFooter>
    </form>
  );
}
