"use client";

import Link from "next/link";
import { useState } from "react";
import { sileo } from "sileo";
import { ColorPicker } from "@/components/color-picker";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ApiError } from "@/core/api/api-error";
import type { UpdateWorkspaceInput } from "@/core/api/endpoints/workspaces.endpoints";
import { APP_ROUTES } from "@/core/config/app-routes";
import {
  ProfileInput,
  Row,
  SettingsCard,
} from "@/features/settings/components/settings-parts";
import { WorkspaceImageField } from "@/features/workspaces/components/workspace-image-field";
import {
  useDeleteWorkspace,
  useUpdateWorkspace,
} from "@/features/workspaces/hooks/use-workspace-mutations";
import { canIn } from "@/features/workspaces/hooks/use-permissions";
import { ROLE_LABELS } from "@/features/workspaces/lib/roles";
import { isWorkspaceNameTaken } from "@/features/workspaces/lib/workspace-name";
import type { Workspace } from "@/features/workspaces/types";
import { selectActiveWorkspace, useAppStore } from "@/store/app-store";

export function WorkspaceSettings() {
  const workspace = useAppStore(selectActiveWorkspace);
  return <WorkspaceSettingsForm key={workspace.id} workspace={workspace} />;
}

function WorkspaceSettingsForm({ workspace }: { workspace: Workspace }) {
  const workspaces = useAppStore((s) => s.workspaces);
  const updateWorkspace = useUpdateWorkspace();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const canEdit = canIn(workspace, "workspace:update");
  const canDelete = canIn(workspace, "workspace:delete");
  const isPersonal = workspace.kind === "personal";

  const save = async (patch: UpdateWorkspaceInput) => {
    try {
      await updateWorkspace.mutateAsync({
        workspaceId: workspace.id,
        ...patch,
      });
      sileo.success({ title: "Espace mis à jour" });
    } catch (error) {
      sileo.error({
        title: "Espace non enregistré",
        description: ApiError.from(error).message,
      });
      throw error;
    }
  };

  const saveName = (value: string | null) => {
    const name = value ?? "";
    if (isWorkspaceNameTaken(workspaces, name, workspace.id)) {
      sileo.error({
        title: "Nom indisponible",
        description: "Un autre de vos espaces porte déjà ce nom.",
      });
      return Promise.reject(new Error("duplicate"));
    }
    return save({ name });
  };

  return (
    <>
      {!canEdit && (
        <p className="rounded-2xl border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
          Seuls les propriétaires et les admins peuvent modifier cet espace.
        </p>
      )}

      <SettingsCard title="Identité">
        <Row
          title="Image"
          description="JPEG, PNG ou WebP, 5 Mo maximum. Sinon, l’initiale s’affiche sur la couleur de l’espace."
        >
          <WorkspaceImageField workspace={workspace} canEdit={canEdit} />
        </Row>
        <Row title="Nom" description="80 caractères maximum.">
          {canEdit ? (
            <ProfileInput
              value={workspace.name}
              onCommit={saveName}
              ariaLabel="Nom de l’espace"
            />
          ) : (
            <span className="text-sm">{workspace.name}</span>
          )}
        </Row>
        <Row
          title="Couleur"
          description="Utilisée pour l’initiale et dans le sélecteur d’espace."
        >
          <div
            className={canEdit ? undefined : "pointer-events-none opacity-50"}
          >
            <ColorPicker
              name="workspace-color"
              value={workspace.color}
              onChange={(color) =>
                color !== workspace.color &&
                save({ color }).catch(() => undefined)
              }
            />
          </div>
        </Row>
      </SettingsCard>

      <SettingsCard title="Informations">
        <Row
          title="Type"
          description={
            isPersonal
              ? "Votre espace privé, créé avec votre compte."
              : "Un espace partagé avec votre équipe."
          }
        >
          <Badge variant="secondary">
            {isPersonal ? "Personnel" : "Équipe"}
          </Badge>
        </Row>
        <Row title="Votre rôle">
          <Badge variant="secondary">{ROLE_LABELS[workspace.myRole]}</Badge>
        </Row>
        {!isPersonal && (
          <Row title="Membres">
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<Link href={APP_ROUTES.team} />}
            >
              {workspace.memberCount}{" "}
              {workspace.memberCount > 1 ? "membres" : "membre"}
            </Button>
          </Row>
        )}
      </SettingsCard>

      {canDelete && (
        <SettingsCard
          title="Zone de danger"
          description="Ces actions sont définitives."
          className="border-destructive/30"
        >
          <Row
            title="Supprimer l’espace"
            description="Supprime ses tâches, événements, catégories et messages pour tous les membres."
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
      )}

      {isPersonal && (
        <p className="text-sm text-muted-foreground">
          L’espace personnel ne peut pas être supprimé.
        </p>
      )}

      <DeleteWorkspaceDialog
        workspace={workspace}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
      />
    </>
  );
}

function DeleteWorkspaceDialog({
  workspace,
  open,
  onOpenChange,
}: {
  workspace: Workspace;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const deleteWorkspace = useDeleteWorkspace();

  function confirm() {
    deleteWorkspace.mutate(workspace.id, {
      onSuccess: () => {
        onOpenChange(false);
        sileo.success({
          title: "Espace supprimé",
          description: workspace.name,
        });
      },
      onError: (error) =>
        sileo.error({
          title: "Suppression impossible",
          description: ApiError.from(error).message,
        }),
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Supprimer « {workspace.name} » ?</DialogTitle>
          <DialogDescription>
            Toutes les données de l’espace seront définitivement supprimées et
            ses {workspace.memberCount} membres perdront leur accès.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button
            variant="destructive"
            className="sm:min-w-40"
            loading={deleteWorkspace.isPending}
            onClick={confirm}
          >
            Supprimer l’espace
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
