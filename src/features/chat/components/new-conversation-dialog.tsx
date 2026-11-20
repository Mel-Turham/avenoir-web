"use client";

import { Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { type FormEvent, useState } from "react";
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
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/core/api/api-error";
import { useChatActions } from "@/features/chat/hooks/use-chat-actions";
import { MemberAvatar } from "@/features/team/components/member-avatar";
import { useCurrentUserId } from "@/features/users/hooks/use-me";
import { useMembers } from "@/store/app-store";

export function NewConversationDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (id: string) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {open && (
          <NewConversationForm
            onDone={(id) => {
              onOpenChange(false);
              if (id) onCreated(id);
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function NewConversationForm({ onDone }: { onDone: (id?: string) => void }) {
  const { createConversation } = useChatActions();
  const [creating, setCreating] = useState(false);
  const members = useMembers();
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  const meId = useCurrentUserId();
  const others = members.filter((m) => m.id !== meId);
  const q = query.trim().toLowerCase();
  const visible = others.filter(
    (m) =>
      !q || [m.name, m.role].some((value) => value.toLowerCase().includes(q)),
  );
  const isGroup = selected.length > 1;

  function toggle(id: string, checked: boolean) {
    setSelected((list) =>
      checked ? [...list, id] : list.filter((item) => item !== id),
    );
    setError(null);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (selected.length === 0) {
      return setError("Choisissez au moins un membre.");
    }
    if (isGroup && !name.trim()) {
      return setError("Donnez un nom au groupe.");
    }
    setCreating(true);
    createConversation({
      kind: isGroup ? "group" : "direct",
      memberIds: selected,
      name: isGroup ? name.trim() : undefined,
    })
      .then((conversation) => onDone(conversation.id))
      .catch((failure) => {
        const apiError = ApiError.from(failure);
        setError(apiError.errors[0]?.message ?? apiError.message);
      })
      .finally(() => setCreating(false));
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-5">
      <DialogHeader>
        <DialogTitle>Nouvelle discussion</DialogTitle>
        <DialogDescription>
          Choisissez un membre pour un message direct, ou plusieurs pour créer
          un groupe.
        </DialogDescription>
      </DialogHeader>

      <FieldGroup className="gap-4">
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
              Aucun membre trouvé.
            </li>
          )}
        </ul>

        {isGroup && (
          <Field>
            <FieldLabel htmlFor="group-name">Nom du groupe</FieldLabel>
            <Input
              id="group-name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError(null);
              }}
              placeholder="Ex. : Lancement v2"
              aria-invalid={error?.includes("nom") || undefined}
            />
          </Field>
        )}

        {error && <FieldError>{error}</FieldError>}
      </FieldGroup>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={() => onDone()}>
          Annuler
        </Button>
        <Button
          type="submit"
          loading={creating}
          className="sm:min-w-36"
          disabled={selected.length === 0}
        >
          {isGroup ? `Créer le groupe (${selected.length + 1})` : "Démarrer"}
        </Button>
      </DialogFooter>
    </form>
  );
}
