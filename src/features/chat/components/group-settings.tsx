"use client";

import {
  Delete02Icon,
  ImageUpload01Icon,
  PencilEdit01Icon,
  Search01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { type FormEvent, useRef, useState } from "react";
import { sileo } from "sileo";
import { FadeArc } from "@/components/fade-arc";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ApiError } from "@/core/api/api-error";
import { ConversationAvatar } from "@/features/chat/components/conversation-avatar";
import { useChatActions } from "@/features/chat/hooks/use-chat-actions";
import type { Conversation } from "@/features/chat/types";
import { MemberAvatar } from "@/features/team/components/member-avatar";
import { useCurrentUserId } from "@/features/users/hooks/use-me";
import {
  AVATAR_MAX_BYTES,
  AVATAR_TYPES,
} from "@/features/users/schemas/account-schemas";
import { cn } from "@/lib/utils";
import { useCan } from "@/features/workspaces/hooks/use-permissions";
import { useMembers } from "@/store/app-store";

const NAME_MAX = 80;
const DESCRIPTION_MAX = 500;

const fail = (title: string) => (error: unknown) =>
  sileo.error({ title, description: ApiError.from(error).message });

export function useCanManageGroup(conversation: Conversation) {
  const meId = useCurrentUserId();
  const can = useCan();
  return (
    conversation.kind === "group" &&
    (conversation.createdById === meId || can("groups:manage:any"))
  );
}

export function GroupAvatarField({
  conversation,
}: {
  conversation: Conversation;
}) {
  const input = useRef<HTMLInputElement>(null);
  const { updateGroupImage, removeGroupImage } = useChatActions();
  const [busy, setBusy] = useState(false);

  const pick = () => input.current?.click();

  function run(task: Promise<unknown>, success: string, failure: string) {
    setBusy(true);
    task
      .then(() => sileo.success({ title: success }))
      .catch(fail(failure))
      .finally(() => setBusy(false));
  }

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
        description: "L'image ne doit pas dépasser 5 Mo.",
      });
      return;
    }
    run(
      updateGroupImage(conversation.id, file),
      "Image du groupe mise à jour",
      "Impossible d'enregistrer l'image",
    );
  }

  const button = (
    <button
      type="button"
      disabled={busy}
      aria-busy={busy || undefined}
      aria-label={
        conversation.image
          ? "Modifier l'image du groupe"
          : "Ajouter une image au groupe"
      }
      onClick={conversation.image ? undefined : pick}
      className="group relative rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/30 disabled:cursor-default"
    >
      <ConversationAvatar conversation={conversation} size="xl" />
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
      {conversation.image ? (
        <DropdownMenu>
          <DropdownMenuTrigger disabled={busy} render={button} />
          <DropdownMenuContent align="center" className="w-48">
            <DropdownMenuItem onClick={pick}>
              <HugeiconsIcon icon={ImageUpload01Icon} />
              Changer l'image
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() =>
                run(
                  removeGroupImage(conversation.id),
                  "Image retirée",
                  "Impossible de retirer l'image",
                )
              }
            >
              <HugeiconsIcon icon={Delete02Icon} />
              Retirer l'image
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        button
      )}
    </>
  );
}

export function EditGroupDialog({
  conversation,
  open,
  onOpenChange,
}: {
  conversation: Conversation;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {open && (
          <EditGroupForm
            conversation={conversation}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function EditGroupForm({
  conversation,
  onDone,
}: {
  conversation: Conversation;
  onDone: () => void;
}) {
  const { updateGroup } = useChatActions();
  const [name, setName] = useState(conversation.name ?? "");
  const [description, setDescription] = useState(
    conversation.description ?? "",
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const nextName = name.trim();
    const nextDescription = description.trim();
    if (!nextName) return setError("Donnez un nom au groupe.");
    if (
      nextName === (conversation.name ?? "") &&
      nextDescription === (conversation.description ?? "")
    ) {
      return onDone();
    }
    setSaving(true);
    updateGroup(conversation.id, {
      name: nextName,
      description: nextDescription || null,
    })
      .then(() => {
        sileo.success({ title: "Groupe mis à jour" });
        onDone();
      })
      .catch((failure) => {
        const apiError = ApiError.from(failure);
        setError(apiError.errors[0]?.message ?? apiError.message);
      })
      .finally(() => setSaving(false));
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-5">
      <DialogHeader>
        <DialogTitle>Modifier le groupe</DialogTitle>
        <DialogDescription>
          Les membres verront les changements immédiatement.
        </DialogDescription>
      </DialogHeader>

      <FieldGroup className="gap-4">
        <Field>
          <FieldLabel htmlFor="group-edit-name">Nom du groupe</FieldLabel>
          <Input
            id="group-edit-name"
            autoFocus
            value={name}
            maxLength={NAME_MAX}
            onChange={(e) => {
              setName(e.target.value);
              setError(null);
            }}
            aria-invalid={!name.trim() && error ? true : undefined}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="group-edit-description">Description</FieldLabel>
          <Textarea
            id="group-edit-description"
            value={description}
            maxLength={DESCRIPTION_MAX}
            rows={4}
            placeholder="À quoi sert ce groupe ?"
            onChange={(e) => {
              setDescription(e.target.value);
              setError(null);
            }}
            className="resize-none"
          />
          <FieldDescription className="text-right tabular-nums">
            {description.length}/{DESCRIPTION_MAX}
          </FieldDescription>
        </Field>
        {error && <FieldError>{error}</FieldError>}
      </FieldGroup>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          Annuler
        </Button>
        <Button type="submit" loading={saving} className="sm:min-w-32">
          Enregistrer
        </Button>
      </DialogFooter>
    </form>
  );
}

export function AddMembersDialog({
  conversation,
  open,
  onOpenChange,
}: {
  conversation: Conversation;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {open && (
          <AddMembersForm
            conversation={conversation}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function AddMembersForm({
  conversation,
  onDone,
}: {
  conversation: Conversation;
  onDone: () => void;
}) {
  const { addGroupMembers } = useChatActions();
  const members = useMembers();
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const inGroup = new Set(conversation.memberIds);
  const candidates = members.filter((m) => !inGroup.has(m.id));
  const q = query.trim().toLowerCase();
  const visible = candidates.filter(
    (m) =>
      !q || [m.name, m.role].some((value) => value.toLowerCase().includes(q)),
  );

  function toggle(id: string, checked: boolean) {
    setSelected((list) =>
      checked ? [...list, id] : list.filter((item) => item !== id),
    );
    setError(null);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (selected.length === 0)
      return setError("Choisissez au moins un membre.");
    setSaving(true);
    addGroupMembers(conversation.id, selected)
      .then(() => {
        sileo.success({
          title:
            selected.length > 1
              ? `${selected.length} membres ajoutés`
              : "Membre ajouté",
          description: "Ils ont été prévenus par une notification.",
        });
        onDone();
      })
      .catch((failure) => {
        const apiError = ApiError.from(failure);
        setError(apiError.errors[0]?.message ?? apiError.message);
      })
      .finally(() => setSaving(false));
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-5">
      <DialogHeader>
        <DialogTitle>Ajouter des membres</DialogTitle>
        <DialogDescription>
          Les personnes ajoutées reçoivent une notification et accèdent à
          l'historique du groupe.
        </DialogDescription>
      </DialogHeader>

      <FieldGroup className="gap-4">
        {candidates.length > 0 && (
          <div className="relative">
            <HugeiconsIcon
              icon={Search01Icon}
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher un membre…"
              className="h-9 pl-9"
            />
          </div>
        )}

        <ul className="-mx-2 flex max-h-64 flex-col overflow-y-auto [scrollbar-width:thin]">
          {visible.map((member) => (
            <li key={member.id}>
              <Label className="flex items-center gap-3 rounded-xl px-2 py-2 font-normal hover:bg-muted">
                <Checkbox
                  checked={selected.includes(member.id)}
                  onCheckedChange={(checked) => toggle(member.id, checked)}
                />
                <MemberAvatar member={member} />
                <span className="grid min-w-0 flex-1">
                  <span className="truncate text-sm font-medium">
                    {member.name}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {member.role}
                  </span>
                </span>
              </Label>
            </li>
          ))}
          {visible.length === 0 && (
            <li className="px-2 py-6 text-center text-sm text-muted-foreground">
              {candidates.length === 0
                ? "Tous les membres de l'espace sont déjà dans le groupe."
                : "Aucun membre trouvé."}
            </li>
          )}
        </ul>

        {error && <FieldError>{error}</FieldError>}
      </FieldGroup>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          Annuler
        </Button>
        <Button
          type="submit"
          loading={saving}
          disabled={selected.length === 0}
          className="sm:min-w-32"
        >
          {selected.length > 1 ? `Ajouter (${selected.length})` : "Ajouter"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function ConfirmMemberDialog({
  open,
  onOpenChange,
  title,
  description,
  action,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  action: string;
  onConfirm: () => Promise<unknown>;
}) {
  const [pending, setPending] = useState(false);

  function confirm() {
    setPending(true);
    onConfirm()
      .then(() => onOpenChange(false))
      .catch(fail(`${action} impossible`))
      .finally(() => setPending(false));
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button
            variant="destructive"
            loading={pending}
            onClick={confirm}
            className="sm:min-w-28"
          >
            {action}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
