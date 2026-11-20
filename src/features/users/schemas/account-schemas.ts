import { z } from "zod";
import { newPasswordSchema } from "@/features/auth/schemas/new-password-schema";

export const DELETE_CONFIRMATION = "SUPPRIMER";

export const changePasswordSchema = (requireCurrent: boolean) =>
  z
    .object({
      currentPassword: requireCurrent
        ? z.string().min(1, "Saisissez votre mot de passe actuel.")
        : z.string(),
      newPassword: newPasswordSchema,
      confirmPassword: z.string().min(1, "Confirmez votre mot de passe."),
    })
    .refine((values) => values.newPassword === values.confirmPassword, {
      message: "Les mots de passe ne correspondent pas.",
      path: ["confirmPassword"],
    });

export type ChangePasswordFormValues = z.infer<
  ReturnType<typeof changePasswordSchema>
>;

export const deleteAccountSchema = (requirePassword: boolean) =>
  z.object({
    password: requirePassword
      ? z.string().min(1, "Saisissez votre mot de passe.")
      : z.string(),
    confirm: z
      .string()
      .refine(
        (value) => value.trim() === DELETE_CONFIRMATION,
        `Saisissez "${DELETE_CONFIRMATION}" pour confirmer.`,
      ),
  });

export type DeleteAccountFormValues = z.infer<
  ReturnType<typeof deleteAccountSchema>
>;

export const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const AVATAR_MAX_BYTES = 5 * 1024 * 1024;
