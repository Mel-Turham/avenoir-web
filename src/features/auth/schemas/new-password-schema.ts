import { z } from "zod";
import { getPasswordStrength } from "@/features/auth/lib/password-strength";

export const newPasswordSchema = z
  .string()
  .min(8, "Le mot de passe doit contenir au moins 8 caractères.")
  .max(128, "Le mot de passe ne doit pas dépasser 128 caractères.")
  .superRefine((value, ctx) => {
    const { level, tip } = getPasswordStrength(value);
    if (level !== "strong") ctx.addIssue({ code: "custom", message: tip });
  });
