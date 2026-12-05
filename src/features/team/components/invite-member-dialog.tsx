"use client";

import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent,
  useRef,
  useState,
} from "react";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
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
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ApiError } from "@/core/api/api-error";
import { useTeamActions } from "@/features/team/hooks/use-team-actions";
import {
  inviteEmailSchema,
  inviteSchema,
} from "@/features/team/schemas/invite-schema";
import { useCanManageRole } from "@/features/workspaces/hooks/use-permissions";
import {
  INVITABLE_ROLES,
  MAX_INVITES_PER_BATCH,
  ROLE_DESCRIPTIONS,
  ROLE_LABELS,
} from "@/features/workspaces/lib/roles";
import type { Invitation } from "@/features/workspaces/types";
import { cn } from "@/lib/utils";
import {
  selectActiveWorkspace,
  selectInvitations,
  useAppStore,
  useMembers,
} from "@/store/app-store";

type Recipient = { email: string; error?: string };

const SEPARATORS = /[\s,;]+/;

const ROLE_ITEMS = Object.fromEntries(
  INVITABLE_ROLES.map((role) => [role, ROLE_LABELS[role]]),
);

export function InviteMemberDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {open && <InviteForm onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}

function InviteForm({ onDone }: { onDone: () => void }) {
  const { sendInvitations } = useTeamActions();
  const [sending, setSending] = useState(false);
  const activeWorkspace = useAppStore(selectActiveWorkspace);
  const members = useMembers();
  const invitations = useAppStore(selectInvitations);
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [draft, setDraft] = useState("");
  const canManageRole = useCanManageRole();
  const invitableRoles = INVITABLE_ROLES.filter(canManageRole);
  const [role, setRole] = useState<Invitation["role"]>("member");
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const memberEmails = new Set(members.map((m) => m.email.toLowerCase()));
  const invitedEmails = new Set(invitations.map((i) => i.email.toLowerCase()));

  const check = (email: string): Recipient => {
    const parsed = inviteEmailSchema.safeParse(email);
    if (!parsed.success) return { email, error: "Adresse invalide" };
    const clean = parsed.data;
    if (memberEmails.has(clean)) return { email: clean, error: "Déjà membre" };
    if (invitedEmails.has(clean))
      return { email: clean, error: "Déjà invité·e" };
    return { email: clean };
  };

  const commit = (raw: string) => {
    const parts = raw.split(SEPARATORS).filter(Boolean);
    if (parts.length === 0) return recipients;
    const next = [...recipients];
    for (const part of parts) {
      const recipient = check(part);
      if (!next.some((r) => r.email === recipient.email)) next.push(recipient);
    }
    setRecipients(next);
    setDraft("");
    setFormError(null);
    return next;
  };

  const remove = (email: string) => {
    setRecipients((list) => list.filter((r) => r.email !== email));
    setFormError(null);
    inputRef.current?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (["Enter", ",", ";", " ", "Tab"].includes(event.key) && draft.trim()) {
      event.preventDefault();
      commit(draft);
    } else if (event.key === "Backspace" && !draft && recipients.length > 0) {
      remove(recipients[recipients.length - 1].email);
    }
  };

  const onPaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const text = event.clipboardData.getData("text");
    if (!SEPARATORS.test(text.trim())) return;
    event.preventDefault();
    commit(`${draft} ${text}`);
  };

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const list = commit(draft);
    if (list.some((r) => r.error)) {
      return setFormError("Retirez les adresses signalées en rouge.");
    }
    const parsed = inviteSchema.safeParse({
      emails: list.map((r) => r.email),
      role,
      message,
    });
    if (!parsed.success) {
      return setFormError(
        parsed.error.issues[0]?.message ?? "Formulaire invalide.",
      );
    }

    const { emails, message: note } = parsed.data;
    setSending(true);
    sendInvitations({ emails, role: parsed.data.role, message: note })
      .then((sent) => {
        sileo.success({
          title:
            sent.length === 1
              ? "Invitation envoyée"
              : `${sent.length} invitations envoyées`,
          description:
            sent.length === 1 ? sent[0]?.email : `Pour ${activeWorkspace.name}`,
        });
        onDone();
      })
      .catch((error) => {
        const apiError = ApiError.from(error);
        setFormError(apiError.errors[0]?.message ?? apiError.message);
      })
      .finally(() => setSending(false));
  }

  const invalidCount = recipients.filter((r) => r.error).length;
  const validCount = recipients.length - invalidCount;

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-5">
      <DialogHeader>
        <DialogTitle>Inviter dans « {activeWorkspace.name} »</DialogTitle>
        <DialogDescription>
          Les personnes invitées reçoivent un email et rejoignent l’espace en
          acceptant l’invitation. Elle expire au bout de 7 jours.
        </DialogDescription>
      </DialogHeader>

      <FieldGroup className="gap-4">
        <Field>
          <FieldLabel htmlFor="invite-emails">Adresses email</FieldLabel>
          <label
            htmlFor="invite-emails"
            className={cn(
              "flex min-h-9 w-full cursor-text flex-wrap items-center gap-1.5 rounded-2xl border border-transparent bg-input/50 px-2 py-1.5 transition-[color,box-shadow] focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30",
              formError &&
                "border-destructive ring-3 ring-destructive/20 dark:border-destructive/50",
            )}
          >
            {recipients.map((recipient) => (
              <span
                key={recipient.email}
                title={recipient.error}
                className={cn(
                  "flex max-w-full items-center gap-1 rounded-full py-0.5 pr-1 pl-2.5 text-xs font-medium",
                  recipient.error
                    ? "bg-destructive/10 text-destructive"
                    : "bg-foreground/8 text-foreground",
                )}
              >
                <span className="truncate">{recipient.email}</span>
                {recipient.error && (
                  <span className="shrink-0 opacity-80">
                    · {recipient.error}
                  </span>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={(event) => {
                    event.preventDefault();
                    remove(recipient.email);
                  }}
                  aria-label={`Retirer ${recipient.email}`}
                  className="size-4 rounded-full hover:bg-foreground/10"
                >
                  <HugeiconsIcon icon={Cancel01Icon} className="size-3" />
                </Button>
              </span>
            ))}
            <Input
              ref={inputRef}
              id="invite-emails"
              type="text"
              inputMode="email"
              autoFocus
              autoComplete="off"
              value={draft}
              onChange={(event) => {
                setDraft(event.target.value);
                setFormError(null);
              }}
              onKeyDown={onKeyDown}
              onPaste={onPaste}
              onBlur={() => draft.trim() && commit(draft)}
              placeholder={
                recipients.length === 0
                  ? "nom@exemple.com, autre@exemple.com"
                  : ""
              }
              aria-invalid={formError ? true : undefined}
              className="h-6 w-auto min-w-40 flex-1 rounded-none border-0 bg-transparent px-1 focus-visible:ring-0 aria-invalid:ring-0"
            />
          </label>
          {formError ? (
            <FieldError>{formError}</FieldError>
          ) : (
            <FieldDescription>
              Séparez les adresses par une virgule ou Entrée. Vous pouvez en
              coller plusieurs ({MAX_INVITES_PER_BATCH} max).
            </FieldDescription>
          )}
        </Field>

        <Field>
          <FieldLabel>Rôle</FieldLabel>
          <Select
            items={ROLE_ITEMS}
            value={role}
            onValueChange={(value) =>
              value && setRole(value as Invitation["role"])
            }
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {invitableRoles.map((item) => (
                <SelectItem key={item} value={item}>
                  {ROLE_LABELS[item]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldDescription>{ROLE_DESCRIPTIONS[role]}</FieldDescription>
        </Field>

        <Field>
          <FieldLabel htmlFor="invite-message">
            Message <span className="text-muted-foreground">(facultatif)</span>
          </FieldLabel>
          <Textarea
            id="invite-message"
            value={message}
            maxLength={500}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Un petit mot ajouté à l’email d’invitation…"
          />
        </Field>
      </FieldGroup>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          Annuler
        </Button>
        <Button
          type="submit"
          loading={sending}
          className="sm:min-w-44"
          disabled={validCount === 0 && !draft.trim()}
        >
          {validCount > 1
            ? `Envoyer ${validCount} invitations`
            : "Envoyer l’invitation"}
        </Button>
      </DialogFooter>
    </form>
  );
}
