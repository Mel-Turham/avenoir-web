"use client";

import {
  Add01Icon,
  Album02Icon,
  Cancel01Icon,
  Delete02Icon,
  FileAttachmentIcon,
  Link01Icon,
  Mic01Icon,
  SentIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import {
  type ClipboardEvent,
  type KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ComposerEmojiPicker } from "@/features/chat/components/composer-emoji-picker";
import { FileBadge } from "@/features/chat/components/message-attachments";
import { useChatActions } from "@/features/chat/hooks/use-chat-actions";
import { useRecordingSignal } from "@/features/chat/hooks/use-recording-signal";
import { useTypingSignal } from "@/features/chat/hooks/use-typing-signal";
import {
  extractUrls,
  formatDuration,
  formatFileSize,
  hostname,
} from "@/features/chat/lib/chat";
import { useLinkPreview } from "@/features/chat/lib/use-link-preview";
import { useVoiceRecorder } from "@/features/chat/lib/use-voice-recorder";
import type { Attachment } from "@/features/chat/types";
import { cn } from "@/lib/utils";

type Pending = Omit<Attachment, "id"> & { key: string };

const SHIMMER =
  "animate-shimmer bg-[linear-gradient(90deg,color-mix(in_oklab,var(--foreground)_6%,transparent)_0%,color-mix(in_oklab,var(--foreground)_13%,transparent)_50%,color-mix(in_oklab,var(--foreground)_6%,transparent)_100%)] bg-size-[200%_100%]";

export function MessageComposer({
  conversationId,
  placeholder,
}: {
  conversationId: string;
  placeholder: string;
}) {
  const { sendMessage, setTyping, setRecording } = useChatActions();
  const typing = useTypingSignal(conversationId, setTyping);
  const [body, setBody] = useState("");
  const [pending, setPending] = useState<Pending[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recorder = useVoiceRecorder();
  useRecordingSignal(conversationId, recorder.recording, setRecording);
  const [dismissedUrl, setDismissedUrl] = useState<string | null>(null);
  const firstUrl = extractUrls(body)[0] ?? null;
  const previewUrl = firstUrl && firstUrl !== dismissedUrl ? firstUrl : null;
  const link = useLinkPreview(previewUrl);

  const canSend = body.trim().length > 0 || pending.length > 0;

  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  function send() {
    if (!canSend) return;
    typing.stop();
    const text = body.trim();
    const strip = ({ key: _key, ...attachment }: Pending) => attachment;
    const images = pending.filter((p) => p.kind === "image").map(strip);
    const files = pending.filter((p) => p.kind !== "image").map(strip);
    const url = extractUrls(text)[0];
    const linkAttachment =
      url && url !== dismissedUrl
        ? [
            {
              kind: "link" as const,
              name: hostname(url),
              url,
              preview:
                link.status === "ready" && link.url === url
                  ? link.preview
                  : undefined,
            },
          ]
        : [];

    const caption = images.length > 0 && files.length === 0 ? text : "";
    if (images.length > 0) sendMessage(conversationId, caption, images);
    for (const file of files) sendMessage(conversationId, "", [file]);
    if (text && !caption) sendMessage(conversationId, text, linkAttachment);

    setBody("");
    setPending([]);
    setDismissedUrl(null);
    textareaRef.current?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      send();
    }
  }

  function addFiles(files: FileList | File[] | null, kind: "image" | "file") {
    if (!files) return;
    const next = Array.from(files).map((file) => {
      const asImage = kind === "image" || file.type.startsWith("image/");
      return {
        key: `${file.name}-${file.lastModified}-${file.size}`,
        kind: asImage ? ("image" as const) : ("file" as const),
        name: file.name,
        size: file.size,
        mimeType: file.type,
        url: URL.createObjectURL(file),
      };
    });
    setPending((list) => [
      ...list,
      ...next.filter((item) => !list.some((p) => p.key === item.key)),
    ]);
    textareaRef.current?.focus();
  }

  function onPaste(event: ClipboardEvent<HTMLTextAreaElement>) {
    const files = Array.from(event.clipboardData.files);
    if (files.length === 0) return;
    event.preventDefault();
    addFiles(files, "file");
  }

  function removePending(item: Pending) {
    if (item.url) URL.revokeObjectURL(item.url);
    setPending((list) => list.filter((p) => p.key !== item.key));
  }

  function insertEmoji(emoji: string) {
    const textarea = textareaRef.current;
    const start = textarea?.selectionStart ?? body.length;
    const end = textarea?.selectionEnd ?? body.length;
    setBody(body.slice(0, start) + emoji + body.slice(end));
    requestAnimationFrame(() => {
      textarea?.focus();
      textarea?.setSelectionRange(start + emoji.length, start + emoji.length);
    });
  }

  async function startRecording() {
    if (
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      return sileo.error({
        title: "Enregistrement indisponible",
        description: "Votre navigateur ne permet pas d’enregistrer de l’audio.",
      });
    }
    typing.stop();
    try {
      await recorder.start();
    } catch {
      sileo.error({
        title: "Micro inaccessible",
        description: "Autorisez l’accès au micro pour envoyer une note vocale.",
      });
    }
  }

  async function sendVoice() {
    const note = await recorder.stop();
    if (!note) return;
    sendMessage(conversationId, "", [
      {
        kind: "audio",
        name: "Note vocale",
        url: note.url,
        duration: note.duration,
        size: note.size,
        mimeType: note.mimeType,
        waveform: note.waveform,
      },
    ]);
  }

  return (
    <div className="border-t bg-card px-2 py-2 md:px-3">
      {pending.length > 0 && !recorder.recording && (
        <ul className="mb-2 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:thin]">
          {pending.map((item) => (
            <li key={item.key} className="relative shrink-0">
              {item.kind === "image" && item.url ? (
                <span className="relative block size-20 overflow-hidden rounded-xl ring-1 ring-foreground/10">
                  <Image
                    src={item.url}
                    alt={item.name}
                    fill
                    unoptimized
                    sizes="80px"
                    className="object-cover"
                  />
                </span>
              ) : (
                <span className="flex h-20 w-48 items-center gap-2.5 rounded-xl bg-muted px-3">
                  <FileBadge name={item.name} />
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-xs font-medium">
                      {item.name}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      {formatFileSize(item.size)}
                    </span>
                  </span>
                </span>
              )}
              <Button
                variant="secondary"
                size="icon-xs"
                className="absolute -top-1.5 -right-1.5 rounded-full shadow-sm"
                onClick={() => removePending(item)}
                aria-label={`Retirer ${item.name}`}
              >
                <HugeiconsIcon icon={Cancel01Icon} />
              </Button>
            </li>
          ))}
        </ul>
      )}

      {previewUrl &&
        link.status !== "idle" &&
        link.status !== "error" &&
        !recorder.recording && (
          <div className="mb-2 flex min-w-0 items-center gap-3 overflow-hidden bg-muted/60 p-2 animate-in fade-in-0">
            <span
              className={cn(
                "relative flex size-16 shrink-0 items-center justify-center overflow-hidden text-muted-foreground",
                link.status === "loading" ? SHIMMER : "bg-foreground/5",
              )}
            >
              {link.status === "ready" &&
                (link.preview.image ? (
                  <Image
                    src={link.preview.image}
                    alt=""
                    fill
                    unoptimized
                    sizes="96px"
                    className="object-cover"
                  />
                ) : (
                  <HugeiconsIcon icon={Link01Icon} className="size-5" />
                ))}
            </span>
            {link.status === "loading" ? (
              <span
                role="status"
                aria-label="Chargement de l’aperçu du lien"
                className="flex min-w-0 flex-1 flex-col justify-center gap-2"
              >
                <span className={cn("h-3.5 w-2/3", SHIMMER)} />
                <span className={cn("h-3 w-11/12", SHIMMER)} />
                <span className={cn("h-3 w-1/4", SHIMMER)} />
              </span>
            ) : (
              <span className="flex min-w-0 flex-1 flex-col justify-center gap-0.5 overflow-hidden">
                <span className="truncate text-sm font-semibold">
                  {link.preview.title}
                </span>
                {link.preview.description && (
                  <span className="truncate text-xs text-muted-foreground">
                    {link.preview.description}
                  </span>
                )}
                <span className="truncate text-xs text-muted-foreground">
                  {hostname(link.url)}
                </span>
              </span>
            )}
            <Button
              variant="ghost"
              size="icon-sm"
              className="shrink-0 self-start rounded-full"
              onClick={() => setDismissedUrl(previewUrl)}
              aria-label="Retirer l’aperçu du lien"
            >
              <HugeiconsIcon icon={Cancel01Icon} />
            </Button>
          </div>
        )}

      <div className="flex items-end gap-2">
        {recorder.recording ? (
          <div className="flex h-11 min-w-0 flex-1 items-center gap-3 rounded-3xl bg-input/50 pr-4 pl-1 animate-in fade-in-0">
            <Button
              variant="ghost"
              size="icon"
              className="shrink-0 rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={recorder.cancel}
              aria-label="Annuler l’enregistrement"
            >
              <HugeiconsIcon icon={Delete02Icon} />
            </Button>
            <span className="size-2.5 shrink-0 animate-pulse rounded-full bg-system-red" />
            <span className="w-10 shrink-0 text-sm tabular-nums">
              {formatDuration(recorder.elapsed)}
            </span>
            <span
              aria-hidden="true"
              className="flex h-7 min-w-0 flex-1 items-center justify-end gap-0.5 overflow-hidden"
            >
              {recorder.levels.map((level, index) => (
                <span
                  key={`level-${index.toString()}`}
                  style={{ height: `${Math.max(0.1, level) * 100}%` }}
                  className="w-0.5 shrink-0 rounded-full bg-primary/80 transition-[height] duration-75"
                />
              ))}
            </span>
          </div>
        ) : (
          <div className="flex min-w-0 flex-1 items-end gap-0.5 rounded-3xl bg-input/50 p-1">
            <ComposerEmojiPicker
              onSelect={insertEmoji}
              returnFocus={textareaRef}
            />
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    className="shrink-0 rounded-full text-muted-foreground transition-transform aria-expanded:rotate-45"
                    aria-label="Joindre"
                  />
                }
              >
                <HugeiconsIcon icon={Add01Icon} />
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="start" className="w-52">
                <DropdownMenuItem
                  onClick={() => imageInputRef.current?.click()}
                >
                  <span className="flex size-7 items-center justify-center rounded-full bg-system-blue text-white">
                    <HugeiconsIcon icon={Album02Icon} className="size-4" />
                  </span>
                  Photos
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => fileInputRef.current?.click()}>
                  <span className="flex size-7 items-center justify-center rounded-full bg-system-purple text-white">
                    <HugeiconsIcon
                      icon={FileAttachmentIcon}
                      className="size-4"
                    />
                  </span>
                  Document
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Textarea
              ref={textareaRef}
              value={body}
              onChange={(e) => {
                setBody(e.target.value);
                typing.notify(e.target.value);
              }}
              onKeyDown={onKeyDown}
              onPaste={onPaste}
              rows={1}
              placeholder={placeholder}
              aria-label="Message"
              className="max-h-36 min-h-9 rounded-none border-0 bg-transparent px-1.5 py-2 focus-visible:ring-0 dark:bg-transparent"
            />
          </div>
        )}

        {recorder.recording || canSend ? (
          <Button
            key="send"
            size="icon"
            className="size-11 shrink-0 rounded-full animate-in zoom-in-75 fade-in-0 duration-150"
            onClick={recorder.recording ? sendVoice : send}
            aria-label={
              recorder.recording ? "Envoyer la note vocale" : "Envoyer"
            }
          >
            <HugeiconsIcon icon={SentIcon} />
          </Button>
        ) : (
          <Button
            key="mic"
            size="icon"
            className={cn(
              "size-11 shrink-0 rounded-full animate-in zoom-in-75 fade-in-0 duration-150",
            )}
            onClick={startRecording}
            aria-label="Enregistrer une note vocale"
          >
            <HugeiconsIcon icon={Mic01Icon} />
          </Button>
        )}
      </div>

      <Input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        tabIndex={-1}
        onChange={(e) => {
          addFiles(e.target.files, "image");
          e.target.value = "";
        }}
      />
      <Input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        tabIndex={-1}
        onChange={(e) => {
          addFiles(e.target.files, "file");
          e.target.value = "";
        }}
      />
    </div>
  );
}
