"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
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
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ApiError } from "@/core/api/api-error";
import { PasswordField } from "@/features/auth/components/auth-parts";
import { useDeleteAccount } from "@/features/users/hooks/use-user-mutations";
import {
  DELETE_CONFIRMATION,
  type DeleteAccountFormValues,
  deleteAccountSchema,
} from "@/features/users/schemas/account-schemas";

export function DeleteAccountDialog({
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
          <DialogTitle>Supprimer le compte</DialogTitle>
          <DialogDescription>
            Votre profil, vos espaces de travail et leurs données seront
            définitivement supprimés. Cette action est irréversible.
          </DialogDescription>
        </DialogHeader>
        {open && (
          <DeleteAccountForm
            hasPassword={hasPassword}
            onCancel={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function DeleteAccountForm({
  hasPassword,
  onCancel,
}: {
  hasPassword: boolean;
  onCancel: () => void;
}) {
  const deleteAccount = useDeleteAccount();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<DeleteAccountFormValues>({
    resolver: zodResolver(deleteAccountSchema(hasPassword)),
    mode: "onBlur",
    defaultValues: { password: "", confirm: "" },
  });

  const onSubmit = handleSubmit(({ password }) =>
    deleteAccount.mutate(
      {
        confirm: DELETE_CONFIRMATION,
        ...(hasPassword ? { password } : {}),
      },
      {
        onSuccess: () => sileo.success({ title: "Compte supprimé" }),
        onError: (error) => {
          const apiError = ApiError.from(error);
          if (apiError.status === 400) {
            setError("password", { type: "server", message: apiError.message });
            return;
          }
          sileo.error({
            title: "Suppression impossible",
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
            id="delete-password"
            label="Mot de passe"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register("password")}
          />
        )}
        <Field data-invalid={Boolean(errors.confirm)} className="gap-2">
          <FieldLabel htmlFor="delete-confirm">
            Saisissez {DELETE_CONFIRMATION} pour confirmer
          </FieldLabel>
          <Input
            id="delete-confirm"
            autoComplete="off"
            placeholder={DELETE_CONFIRMATION}
            aria-invalid={errors.confirm ? true : undefined}
            {...register("confirm")}
          />
          {errors.confirm && (
            <FieldError className="text-xs">
              {errors.confirm.message}
            </FieldError>
          )}
        </Field>
      </FieldGroup>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          Annuler
        </Button>
        <Button
          type="submit"
          variant="destructive"
          className="min-w-40"
          loading={deleteAccount.isPending}
        >
          Supprimer le compte
        </Button>
      </DialogFooter>
    </form>
  );
}
