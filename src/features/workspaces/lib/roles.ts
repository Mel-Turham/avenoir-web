import type { Invitation, WorkspaceRole } from "@/features/workspaces/types";

export const INVITATION_TTL_DAYS = 7;
export const MAX_INVITES_PER_BATCH = 20;

export const ROLE_LABELS: Record<WorkspaceRole, string> = {
  owner: "Propriétaire",
  admin: "Admin",
  member: "Membre",
};

export const ROLE_DESCRIPTIONS: Record<WorkspaceRole, string> = {
  owner: "Contrôle total de l’espace, y compris sa suppression.",
  admin: "Gère les membres, les invitations et les paramètres.",
  member: "Crée et modifie les tâches, événements et catégories.",
};

export const ROLE_PILL: Record<WorkspaceRole, string> = {
  owner: "bg-system-purple/12 text-system-purple-text",
  admin: "bg-system-blue/12 text-system-blue-text",
  member: "bg-secondary text-muted-foreground",
};

export const INVITABLE_ROLES: Invitation["role"][] = ["member", "admin"];

export function canManageMembers(role: WorkspaceRole | null | undefined) {
  return role === "owner" || role === "admin";
}

export function invitationExpiry(from: Date) {
  return new Date(
    from.getTime() + INVITATION_TTL_DAYS * 24 * 60 * 60 * 1000,
  ).toISOString();
}
