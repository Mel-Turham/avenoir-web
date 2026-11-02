import { z } from "zod";
import { getPasswordStrength } from "@/features/auth/lib/password-strength";

export const newPasswordSchema = z
  .string()
  .min(8, "Le mot de passe doit contenir au moins 8 caractères.")
  .refine((value) => getPasswordStrength(value).level !== "weak", {
    message: "Ce mot de passe est trop faible.",
  });
