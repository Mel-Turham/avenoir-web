import { z } from "zod";
import { newPasswordSchema } from "@/features/auth/schemas/new-password-schema";

export const signupSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "L’adresse email est requise.")
    .email("Saisissez une adresse email valide."),
  password: newPasswordSchema,
  termsAccepted: z.boolean().refine((accepted) => accepted, {
    message: "Vous devez accepter les conditions pour créer un compte.",
  }),
});

export type SignupFormValues = z.infer<typeof signupSchema>;
