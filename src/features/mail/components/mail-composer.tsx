"use client";

import {
  Attachment01Icon,
  Cancel01Icon,
  MailSend01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  type DragEvent,
  type FormEvent,
  type ReactNode,
  useRef,
  useState,
} from "react";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ApiError } from "@/core/api/api-error";
import { formatFileSize } from "@/features/chat/lib/chat";
import { BrandIcon } from "@/features/mail/components/mail-accounts";
import { FileRow } from "@/features/mail/components/mail-attachments";
import { useMailAccountList } from "@/features/mail/hooks/use-mail-accounts";
import { useSendMail } from "@/features/mail/hooks/use-mail-messages";
import {
  accountLabel,
  addFiles,
  addressLabel,
  formatAddresses,
  fullDate,
  MAX_MAIL_BYTES,
  messageDate,
  parseAddresses,
} from "@/features/mail/lib/mail";
import { useMailStore } from "@/features/mail/store/mail-store";
import type { ComposeDraft } from "@/features/mail/types";
import { cn } from "@/lib/utils";

const TITLES = {
  new: "Nouveau message",
  reply: "Répondre",
  replyAll: "Répondre à tous",
  forward: "Transférer",
} as const;

export function MailComposer() {
  const draft = useMailStore((s) => s.compose);
  const closeCompose = useMailStore((s) => s.closeCompose);

  return (
    <Dialog
      open={Boolean(draft)}
      onOpenChange={(open) => {
        if (!open) closeCompose();
      }}
    >
      <DialogContent className="h-[min(40rem,calc(100dvh-2rem))] grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] gap-0 overflow-hidden p-0 sm:max-w-2xl sm:p-0">
        {draft && (
          <ComposerForm key={draft.source?.id ?? draft.mode} draft={draft} />
        )}
      </DialogContent>
    </Dialog>
  );
}

function ComposerForm({ draft }: { draft: ComposeDraft }) {
  const closeCompose = useMailStore((s) => s.closeCompose);
  const sendMail = useSendMail();
  const source = draft.source;
  const replying = draft.mode === "reply" || draft.mode === "replyAll";
  const fixedSubject = draft.mode !== "new";
  const senders = useMailAccountList().filter((a) => a.status === "active");
  const [accountId, setAccountId] = useState(draft.accountId);
  const [to, setTo] = useState(replying ? "" : formatAddresses(draft.to));
  const [cc, setCc] = useState(replying ? "" : formatAddresses(draft.cc));
  const [showCc, setShowCc] = useState(!replying && draft.cc.length > 0);
  const [subject, setSubject] = useState(draft.subject);
  const [body, setBody] = useState(draft.body);
  const [error, setError] = useState<string | null>(null);
  const [files, setFiles] = useState<File[]>(draft.files ?? []);
  const [dragging, setDragging] = useState(false);
  const picker = useRef<HTMLInputElement>(null);
  const forwarded = draft.mode === "forward" ? (source?.attachments ?? []) : [];
  const totalSize = files.reduce((sum, f) => sum + f.size, 0);

  function attach(incoming: File[]) {
    if (incoming.length === 0) return;
    const result = addFiles(files, incoming);
    setFiles(result.files);
    setError(result.error);
  }

  function detach(index: number) {
    setFiles((current) => current.filter((_, i) => i !== index));
  }

  function onDragOver(event: DragEvent) {
    if (!event.dataTransfer.types.includes("Files")) return;
    event.preventDefault();
    setDragging(true);
  }

  function onDrop(event: DragEvent) {
    event.preventDefault();
    setDragging(false);
    attach(Array.from(event.dataTransfer.files));
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const toList = parseAddresses(to);
    const ccList = parseAddresses(cc);
    if (!toList || !ccList) {
      setError("Une adresse e-mail n’est pas valide.");
      return;
    }
    if (!replying && toList.length === 0) {
      setError("Ajoutez au moins un destinataire.");
      return;
    }
    setError(null);
    sendMail.mutate(
      {
        accountId,
        mode: draft.mode,
        sourceId: source?.id,
        to: toList,
        cc: ccList,
        subject,
        body,
        files,
      },
      {
        onSuccess: () => {
          closeCompose();
          sileo.success({ title: "E-mail envoyé" });
        },
        onError: (failure) => {
          const apiError = ApiError.from(failure);
          setError(apiError.errors[0]?.message ?? apiError.message);
        },
      },
    );
  }

  return (
    <form
      onSubmit={submit}
      onDragOver={onDragOver}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          setDragging(false);
        }
      }}
      onDrop={onDrop}
      className="relative flex h-full min-h-0 min-w-0 flex-col"
    >
      {dragging && (
        <div className="pointer-events-none absolute inset-2 z-10 flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-primary bg-primary/5 text-primary backdrop-blur-[2px]">
          <HugeiconsIcon icon={Attachment01Icon} className="size-6" />
          <span className="text-sm font-medium">
            Déposez vos fichiers pour les joindre
          </span>
        </div>
      )}
      <div className="px-5 pt-5 pb-3 pr-14">
        <DialogTitle className="text-base font-semibold">
          {TITLES[draft.mode]}
        </DialogTitle>
        <DialogDescription className="sr-only">
          Rédiger un e-mail depuis votre boîte mail
        </DialogDescription>
      </div>

      <div className="flex flex-col border-y">
        {senders.length > 1 && !source && (
          <Row label="De" htmlFor="mail-from">
            <Select
              items={Object.fromEntries(
                senders.map((a) => [a.id, `${accountLabel(a)} · ${a.email}`]),
              )}
              value={accountId}
              onValueChange={(v) => v && setAccountId(v)}
            >
              <SelectTrigger
                id="mail-from"
                className="h-10 w-full justify-start gap-2 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0 dark:bg-transparent"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {senders.map((account) => (
                  <SelectItem key={account.id} value={account.id}>
                    <BrandIcon brand={account.brand.key} className="size-4" />
                    <span className="truncate">
                      {accountLabel(account)}
                      <span className="text-muted-foreground">
                        {" "}
                        · {account.email}
                      </span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Row>
        )}
        {replying && (
          <Row label="À">
            <span className="flex h-10 min-w-0 flex-1 items-center truncate text-sm">
              {[...draft.to, ...draft.cc].map(addressLabel).join(", ")}
            </span>
            {!showCc && (
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => setShowCc(true)}
                className="text-muted-foreground"
              >
                Cc
              </Button>
            )}
          </Row>
        )}
        {!replying && (
          <Row label="À" htmlFor="mail-to">
            <Input
              id="mail-to"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="nom@exemple.com"
              autoFocus={draft.mode === "new" || draft.mode === "forward"}
              aria-invalid={Boolean(error) || undefined}
              className="h-10 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0 dark:bg-transparent"
            />
            {!showCc && (
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => setShowCc(true)}
                className="text-muted-foreground"
              >
                Cc
              </Button>
            )}
          </Row>
        )}
        {showCc && (
          <Row label="Cc" htmlFor="mail-cc">
            <Input
              id="mail-cc"
              value={cc}
              onChange={(e) => setCc(e.target.value)}
              className="h-10 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0 dark:bg-transparent"
            />
          </Row>
        )}
        <Row label="Objet" htmlFor="mail-subject" last>
          <Input
            id="mail-subject"
            value={subject}
            readOnly={fixedSubject}
            onChange={(e) => setSubject(e.target.value)}
            className="h-10 border-0 bg-transparent px-0 font-medium shadow-none focus-visible:ring-0 dark:bg-transparent"
          />
        </Row>
      </div>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3 overflow-y-auto px-5 py-4 [scrollbar-width:thin]">
        <Textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          autoFocus={draft.mode === "reply" || draft.mode === "replyAll"}
          placeholder="Écrivez votre message…"
          className="min-h-40 w-full shrink-0 grow min-w-0 max-w-full [overflow-wrap:anywhere] whitespace-pre-wrap rounded-none border-0 bg-transparent px-0 py-0 shadow-none focus-visible:ring-0 dark:bg-transparent"
        />
        {(files.length > 0 || forwarded.length > 0) && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="font-medium">
                Pièces jointes
                {forwarded.length > 0 &&
                  ` · ${forwarded.length} transférée${forwarded.length > 1 ? "s" : ""} avec le message`}
              </span>
              {files.length > 0 && (
                <span
                  className={cn(
                    "tabular-nums",
                    totalSize > MAX_MAIL_BYTES * 0.9 &&
                      "text-system-orange-text",
                  )}
                >
                  {formatFileSize(totalSize)} sur 25 Mo
                </span>
              )}
            </div>
            <ul className="grid gap-2 sm:grid-cols-2">
              {forwarded.map((attachment) => (
                <FileRow
                  key={attachment.id}
                  name={attachment.name}
                  size={attachment.size}
                  className="bg-muted/40"
                />
              ))}
              {files.map((file, index) => (
                <FileRow
                  key={`${file.name}-${file.size}-${file.lastModified}`}
                  name={file.name}
                  size={file.size}
                  action={
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => detach(index)}
                      aria-label={`Retirer ${file.name}`}
                      className="text-muted-foreground"
                    >
                      <HugeiconsIcon icon={Cancel01Icon} />
                    </Button>
                  }
                />
              ))}
            </ul>
          </div>
        )}
        {source && (
          <blockquote className="border-l-2 pl-3 text-xs text-muted-foreground">
            <p className="mb-1 font-medium">
              {fullDate(messageDate(source))}, {addressLabel(source.from)} a
              écrit :
            </p>
            <p className="line-clamp-4">{source.preview}</p>
          </blockquote>
        )}
      </div>

      <div className="flex items-center gap-3 border-t px-5 py-3">
        <Input
          ref={picker}
          type="file"
          multiple
          tabIndex={-1}
          aria-hidden
          className="hidden"
          onChange={(e) => {
            attach(Array.from(e.target.files ?? []));
            e.target.value = "";
          }}
        />
        <Button
          type="button"
          variant="ghost"
          onClick={() => picker.current?.click()}
          className="-ml-2 text-muted-foreground"
        >
          <HugeiconsIcon icon={Attachment01Icon} />
          Joindre
        </Button>
        {error ? (
          <p role="alert" className="flex-1 text-xs text-destructive">
            {error}
          </p>
        ) : (
          <span className="flex-1" />
        )}
        <Button type="button" variant="ghost" onClick={closeCompose}>
          Annuler
        </Button>
        <Button type="submit" loading={sendMail.isPending} className="min-w-28">
          <HugeiconsIcon icon={MailSend01Icon} />
          Envoyer
        </Button>
      </div>
    </form>
  );
}

function Row({
  label,
  htmlFor,
  last,
  children,
}: {
  label: string;
  htmlFor?: string;
  last?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={
        last
          ? "flex items-center gap-3 px-5"
          : "flex items-center gap-3 border-b px-5"
      }
    >
      <Label
        htmlFor={htmlFor}
        className="w-12 shrink-0 font-normal text-muted-foreground"
      >
        {label}
      </Label>
      {children}
    </div>
  );
}
