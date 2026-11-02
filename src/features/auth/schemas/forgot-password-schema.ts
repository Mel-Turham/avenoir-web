import { z } from "zod";

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "L’adresse email est requise.")
    .email("Saisissez une adresse email valide."),
});

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;
