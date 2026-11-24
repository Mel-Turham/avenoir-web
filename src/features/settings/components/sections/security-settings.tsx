"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Row,
  SettingsCard,
} from "@/features/settings/components/settings-parts";
import { ActiveSessions } from "@/features/users/components/active-sessions";
import { ChangePasswordDialog } from "@/features/users/components/change-password-dialog";
import { DeleteAccountDialog } from "@/features/users/components/delete-account-dialog";
import { useCurrentUser } from "@/features/users/hooks/use-me";

export function SecuritySettings() {
  const user = useCurrentUser();
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  if (!user) return null;

  return (
    <>
      <SettingsCard title="Connexion">
        <Row
          title="Mot de passe"
          description={
            user.hasPassword
              ? "Vos autres sessions sont déconnectées à chaque changement."
              : "Aucun mot de passe : vous vous connectez avec Google."
          }
        >
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPasswordOpen(true)}
          >
            {user.hasPassword ? "Changer" : "Définir"}
          </Button>
        </Row>
        <Row title="Google" description="Connexion avec votre compte Google.">
          <Badge variant={user.hasGoogle ? "default" : "secondary"}>
            {user.hasGoogle ? "Associé" : "Non associé"}
          </Badge>
        </Row>
      </SettingsCard>

      <ActiveSessions />

      <SettingsCard
        title="Zone de danger"
        description="Ces actions sont définitives."
        className="border-destructive/30"
      >
        <Row
          title="Supprimer le compte"
          description="Supprime votre profil, vos espaces de travail et leurs données."
        >
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setDeleteOpen(true)}
          >
            Supprimer
          </Button>
        </Row>
      </SettingsCard>

      <ChangePasswordDialog
        open={passwordOpen}
        onOpenChange={setPasswordOpen}
        hasPassword={user.hasPassword}
      />
      <DeleteAccountDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        hasPassword={user.hasPassword}
      />
    </>
  );
}
