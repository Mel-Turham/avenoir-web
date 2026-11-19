import { z } from "zod";
import { MAX_INVITES_PER_BATCH } from "@/features/workspaces/lib/roles";

export const inviteEmailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email("Adresse email invalide.");

export const inviteSchema = z.object({
  emails: z
    .array(inviteEmailSchema)
    .min(1, "Ajoutez au moins une adresse email.")
    .max(
      MAX_INVITES_PER_BATCH,
      `${MAX_INVITES_PER_BATCH} invitations maximum à la fois.`,
    ),
  role: z.enum(["member", "admin"]),
  message: z
    .string()
    .trim()
    .max(500, "500 caractères maximum.")
    .optional()
    .transform((value) => value || undefined),
});

export type InviteFormValues = z.input<typeof inviteSchema>;
export type InvitePayload = z.output<typeof inviteSchema>;
