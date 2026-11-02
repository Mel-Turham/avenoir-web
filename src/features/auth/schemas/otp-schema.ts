import { z } from "zod";

export const otpSchema = z.object({
  code: z
    .string()
    .length(6, "Saisissez le code complet à 6 chiffres.")
    .regex(/^\d{6}$/, "Le code doit contenir uniquement des chiffres."),
});

export type OtpFormValues = z.infer<typeof otpSchema>;
