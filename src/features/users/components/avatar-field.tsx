"use client";

import {
  Delete02Icon,
  ImageUpload01Icon,
  PencilEdit01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { type ComponentProps, useRef } from "react";
import { sileo } from "sileo";
import { FadeArc } from "@/components/fade-arc";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ApiError } from "@/core/api/api-error";
import { CurrentUserAvatar } from "@/features/users/components/current-user-avatar";
import {
  useRemoveAvatar,
  useUpdateAvatar,
} from "@/features/users/hooks/use-user-mutations";
import {
  AVATAR_MAX_BYTES,
  AVATAR_TYPES,
} from "@/features/users/schemas/account-schemas";
import { cn } from "@/lib/utils";
import type { User } from "@/shared/types/user";

export function AvatarField({ user }: { user: User }) {
  const input = useRef<HTMLInputElement>(null);
  const updateAvatar = useUpdateAvatar();
  const removeAvatar = useRemoveAvatar();
  const busy = updateAvatar.isPending || removeAvatar.isPending;

  const fail = (title: string) => (error: unknown) =>
    sileo.error({ title, description: ApiError.from(error).message });

  const pick = () => input.current?.click();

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
        description: "La photo ne doit pas dépasser 5 Mo.",
      });
      return;
    }
    updateAvatar.mutate(file, {
      onSuccess: () => sileo.success({ title: "Photo mise à jour" }),
      onError: fail("Impossible d'enregistrer la photo"),
    });
  }

  function remove() {
    removeAvatar.mutate(undefined, {
      onSuccess: () => sileo.success({ title: "Photo retirée" }),
      onError: fail("Impossible de retirer la photo"),
    });
  }

  const trigger = (
    <AvatarButton
      user={user}
      busy={busy}
      aria-label="Modifier la photo de profil"
    />
  );

  return (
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
      {user.userAvatar ? (
        <DropdownMenu>
          <DropdownMenuTrigger disabled={busy} render={trigger} />
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem onClick={pick}>
              <HugeiconsIcon icon={ImageUpload01Icon} />
              Changer la photo
            </DropdownMenuItem>
            <DropdownMenuItem variant="destructive" onClick={remove}>
              <HugeiconsIcon icon={Delete02Icon} />
              Retirer la photo
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <AvatarButton
          user={user}
          busy={busy}
          aria-label="Ajouter une photo de profil"
          onClick={pick}
        />
      )}
    </>
  );
}

function AvatarButton({
  user,
  busy,
  className,
  ...props
}: ComponentProps<"button"> & { user: User; busy: boolean }) {
  return (
    <button
      type="button"
      disabled={busy}
      aria-busy={busy || undefined}
      className={cn(
        "group relative rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/30 disabled:cursor-default",
        className,
      )}
      {...props}
    >
      <CurrentUserAvatar user={user} size="xl" />
      <span
        className={cn(
          "absolute inset-0 flex items-center justify-center rounded-full bg-black/45 text-white transition-opacity duration-200",
          busy ? "opacity-100" : "opacity-0",
        )}
      >
        {busy && <FadeArc aria-label="Chargement" className="size-5" />}
      </span>
      <span className="absolute -right-0.5 -bottom-0.5 flex size-6 items-center justify-center rounded-full border bg-background text-foreground shadow-sm transition-colors duration-200 group-hover:bg-muted">
        <HugeiconsIcon icon={PencilEdit01Icon} className="size-3.5" />
      </span>
    </button>
  );
}
