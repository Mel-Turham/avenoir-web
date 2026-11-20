"use client";

import { Delete02Icon, ImageUpload01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useRef } from "react";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/core/api/api-error";
import {
  AVATAR_MAX_BYTES,
  AVATAR_TYPES,
} from "@/features/users/schemas/account-schemas";
import { WorkspaceTile } from "@/features/workspaces/components/workspace-tile";
import {
  useRemoveWorkspaceImage,
  useUpdateWorkspaceImage,
} from "@/features/workspaces/hooks/use-workspace-mutations";
import type { Workspace } from "@/features/workspaces/types";

export function WorkspaceImageField({
  workspace,
  canEdit,
}: {
  workspace: Workspace;
  canEdit: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const updateImage = useUpdateWorkspaceImage();
  const removeImage = useRemoveWorkspaceImage();
  const busy = updateImage.isPending || removeImage.isPending;

  const fail = (title: string) => (error: unknown) =>
    sileo.error({ title, description: ApiError.from(error).message });

  function upload(file: File | undefined) {
    if (!file) return;
    if (!AVATAR_TYPES.includes(file.type)) {
      sileo.error({
        title: "Format non pris en charge",
        description: "Choisissez une image JPEG, PNG ou WebP.",
      });
      return;
    }
    if (file.size > AVATAR_MAX_BYTES) {
      sileo.error({
        title: "Image trop lourde",
        description: "L’image ne doit pas dépasser 5 Mo.",
      });
      return;
    }
    updateImage.mutate(
      { workspaceId: workspace.id, file },
      {
        onSuccess: () => sileo.success({ title: "Image mise à jour" }),
        onError: fail("Impossible d’enregistrer l’image"),
      },
    );
  }

  return (
    <div className="flex items-center gap-3">
      <WorkspaceTile workspace={workspace} size="lg" />
      {canEdit && (
        <>
          <input
            ref={input}
            type="file"
            accept={AVATAR_TYPES.join(",")}
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            onChange={(event) => {
              upload(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="min-w-24"
            disabled={busy}
            loading={updateImage.isPending}
            onClick={() => input.current?.click()}
          >
            <HugeiconsIcon icon={ImageUpload01Icon} />
            Changer
          </Button>
          {workspace.image && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Retirer l’image"
              disabled={busy}
              loading={removeImage.isPending}
              onClick={() =>
                removeImage.mutate(workspace.id, {
                  onSuccess: () => sileo.success({ title: "Image retirée" }),
                  onError: fail("Impossible de retirer l’image"),
                })
              }
            >
              <HugeiconsIcon icon={Delete02Icon} />
            </Button>
          )}
        </>
      )}
    </div>
  );
}
