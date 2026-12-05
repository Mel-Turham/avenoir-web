"use client";

import {
  Download04Icon,
  Image01Icon,
  Mic01Icon,
  PauseIcon,
  PlayIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import { type MouseEvent, type ReactNode, useState } from "react";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
import { avatarGradient } from "@/components/user-avatar";
import {
  fileType,
  formatDuration,
  formatFileSize,
  hostname,
} from "@/features/chat/lib/chat";
import { downloadAttachment } from "@/features/chat/lib/download";
import { useAudioPlayer } from "@/features/chat/lib/use-audio-player";
import type { Attachment, LinkPreview } from "@/features/chat/types";
import { MemberAvatar } from "@/features/team/components/member-avatar";
import type { Member } from "@/features/team/types";
import { cn } from "@/lib/utils";

export function ImageTile({
  attachment,
  className,
  children,
  onDownload,
}: {
  attachment: Attachment;
  className?: string;
  children?: ReactNode;
  onDownload?: () => void;
}) {
  return (
    <figure
      title={attachment.name}
      className={cn(
        "group/tile relative aspect-4/3 overflow-hidden",
        className,
      )}
      style={attachment.url ? undefined : avatarGradient(attachment.id)}
    >
      {attachment.url ? (
        <Image
          src={attachment.url}
          alt={attachment.name}
          fill
          unoptimized
          sizes="(max-width: 640px) 70vw, 320px"
          className="object-cover"
        />
      ) : (
        <span className="absolute inset-0 flex items-center justify-center text-white/90">
          <HugeiconsIcon icon={Image01Icon} className="size-6" />
        </span>
      )}
      {children}
      {onDownload && attachment.url && (
        <button
          type="button"
          aria-label={`Télécharger ${attachment.name}`}
          onClick={onDownload}
          className="absolute top-1.5 right-1.5 z-10 flex size-8 items-center justify-center rounded-full bg-black/55 text-white opacity-0 transition-opacity group-hover/tile:opacity-100 hover:bg-black/70 focus-visible:opacity-100 pointer-coarse:opacity-100"
        >
          <HugeiconsIcon icon={Download04Icon} className="size-4" />
        </button>
      )}
    </figure>
  );
}

export function ImageGrid({
  images,
  overlay,
  className,
  onDownload = downloadAttachment,
}: {
  images: Attachment[];
  overlay?: ReactNode;
  className?: string;
  onDownload?: (image: Attachment) => void;
}) {
  const shown = images.slice(0, 4);
  const extra = images.length - shown.length;
  return (
    <div
      className={cn(
        "relative grid w-72 max-w-full gap-0.5 overflow-hidden rounded-xl sm:w-80",
        shown.length > 1 && "grid-cols-2",
        className,
      )}
    >
      {shown.map((image, index) => (
        <ImageTile
          key={image.id}
          attachment={image}
          onDownload={
            extra > 0 && index === shown.length - 1
              ? undefined
              : () => onDownload(image)
          }
          className={cn(
            shown.length === 1 ? "aspect-4/3" : "aspect-square",
            shown.length === 3 && index === 0 && "col-span-2 aspect-2/1",
          )}
        >
          {extra > 0 && index === shown.length - 1 && (
            <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-2xl font-semibold text-white">
              +{extra}
            </span>
          )}
        </ImageTile>
      ))}
      {overlay}
    </div>
  );
}

export function VoiceNote({
  attachment,
  mine,
  author,
  meta,
}: {
  attachment: Attachment;
  mine: boolean;
  author?: Member;
  meta?: ReactNode;
}) {
  const fallback = attachment.duration ?? 30;
  const { playing, elapsed, duration, toggle, seek } = useAudioPlayer(
    attachment.url,
    fallback,
  );
  const bars = attachment.waveform ?? waveform(attachment.id);
  const progress = duration > 0 ? Math.min(1, elapsed / duration) : 0;
  const started = playing || elapsed > 0;

  function onSeek(event: MouseEvent<HTMLButtonElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    seek((event.clientX - rect.left) / rect.width);
  }

  return (
    <div className="grid w-64 max-w-full grid-cols-[auto_auto_minmax(0,1fr)] grid-rows-[2.5rem_auto] items-center gap-x-2 pt-1 pr-1 sm:w-72">
      {author && !mine ? (
        <span className="relative row-span-2 shrink-0 self-center">
          <MemberAvatar member={author} size="lg" />
          <span className="absolute -right-1 -bottom-0.5 flex size-4.5 items-center justify-center rounded-full bg-primary text-primary-foreground ring-2 ring-card">
            <HugeiconsIcon icon={Mic01Icon} className="size-2.5" />
          </span>
        </span>
      ) : (
        <span className="row-span-2 w-0" />
      )}
      <Button
        size="icon"
        variant="ghost"
        className={cn(
          "size-10 shrink-0 rounded-full",
          mine
            ? "text-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground dark:hover:bg-primary-foreground/15"
            : "text-muted-foreground hover:text-foreground",
        )}
        onClick={toggle}
        aria-label={playing ? "Mettre en pause" : "Écouter la note vocale"}
      >
        <HugeiconsIcon
          icon={playing ? PauseIcon : PlayIcon}
          className="size-6 fill-current"
        />
      </Button>
      <Button
        variant="ghost"
        onClick={onSeek}
        aria-label="Avancer dans la note vocale"
        className="relative h-8 w-full gap-[2px] rounded-none p-0 hover:bg-transparent dark:hover:bg-transparent"
      >
        {bars.map((height, index) => (
          <span
            key={`${attachment.id}-${index.toString()}`}
            style={{ height: `${Math.max(0.15, height) * 100}%` }}
            className={cn(
              "min-w-0 flex-1 rounded-full",
              index / bars.length < progress
                ? mine
                  ? "bg-primary-foreground"
                  : "bg-primary"
                : mine
                  ? "bg-primary-foreground/45"
                  : "bg-foreground/25",
            )}
          />
        ))}
        <span
          aria-hidden="true"
          style={{ left: `${progress * 100}%` }}
          className={cn(
            "absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full shadow-sm",
            mine ? "bg-primary-foreground" : "bg-primary",
          )}
        />
      </Button>
      <span className="col-start-3 flex items-center justify-between gap-2 pb-0.5">
        <span
          className={cn(
            "text-[11px] tabular-nums",
            mine ? "text-primary-foreground/75" : "text-muted-foreground",
          )}
        >
          {formatDuration(started ? elapsed : duration)}
        </span>
        {meta}
      </span>
    </div>
  );
}

function waveform(seed: string) {
  let h = 0;
  for (const char of seed) h = (h * 31 + char.charCodeAt(0)) >>> 0;
  return Array.from({ length: 36 }, (_, i) => {
    h = (h * 1103515245 + 12345) >>> 0;
    const envelope = Math.sin((i / 35) * Math.PI) * 0.6 + 0.4;
    return Math.max(0.15, ((h % 100) / 100) * envelope);
  });
}

export function FileBadge({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const type = fileType(name);
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative flex h-11 w-9 shrink-0 items-end justify-center rounded-md pb-1.5 text-[9px] font-bold tracking-wide text-white [clip-path:polygon(0_0,70%_0,100%_22%,100%_100%,0_100%)]",
        type.tone,
        className,
      )}
    >
      <span className="absolute top-0 right-0 size-2.5 rounded-bl-sm bg-white/40" />
      {type.label.slice(0, 4)}
    </span>
  );
}

function DocumentPage() {
  return (
    <div className="relative h-32 overflow-hidden rounded-t-xl bg-white">
      <div className="absolute inset-x-6 top-5 flex flex-col gap-2 blur-[1.5px]">
        <span className="h-3 w-2/5 rounded-sm bg-neutral-300" />
        <span className="h-2 w-full rounded-sm bg-neutral-200" />
        <span className="h-2 w-11/12 rounded-sm bg-neutral-200" />
        <span className="h-2 w-4/5 rounded-sm bg-neutral-200" />
        <span className="mt-2 h-8 w-full rounded-sm bg-neutral-100" />
        <span className="h-2 w-3/4 rounded-sm bg-neutral-200" />
        <span className="h-2 w-full rounded-sm bg-neutral-200" />
      </div>
    </div>
  );
}

export function DocumentCard({
  attachment,
  mine,
  meta,
}: {
  attachment: Attachment;
  mine: boolean;
  meta?: ReactNode;
}) {
  const type = fileType(attachment.name);
  const details = [
    attachment.pages
      ? `${attachment.pages} page${attachment.pages > 1 ? "s" : ""}`
      : null,
    type.label,
    formatFileSize(attachment.size),
  ].filter(Boolean);

  const [saving, setSaving] = useState(false);

  function open() {
    if (!attachment.url) {
      sileo.info({
        title: "Aperçu indisponible",
        description: "Le fichier n'est pas encore prêt.",
      });
      return;
    }
    window.open(attachment.url, "_blank", "noopener");
  }

  async function save() {
    setSaving(true);
    try {
      await downloadAttachment(attachment);
    } finally {
      setSaving(false);
    }
  }

  const action = cn(
    "h-11 flex-1 rounded-none border-0 font-semibold",
    mine
      ? "text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground dark:hover:bg-primary-foreground/10"
      : "text-primary hover:bg-foreground/5 hover:text-primary",
  );

  return (
    <div className="w-72 max-w-full overflow-hidden sm:w-80">
      <div
        className={cn(
          "overflow-hidden rounded-xl",
          mine ? "bg-black/15" : "bg-foreground/5",
        )}
      >
        {type.document && <DocumentPage />}
        <div className="flex items-start gap-3 px-3 py-3">
          <FileBadge name={attachment.name} />
          <div className="min-w-0 flex-1">
            <p className="text-sm leading-snug font-medium break-all">
              {attachment.name}
            </p>
            <p
              className={cn(
                "mt-0.5 text-xs",
                mine ? "text-primary-foreground/75" : "text-muted-foreground",
              )}
            >
              {details.join(" • ")}
            </p>
          </div>
        </div>
      </div>
      {meta && <div className="flex justify-end px-1.5 pt-1">{meta}</div>}
      <div
        className={cn(
          "mt-1 flex divide-x border-t",
          mine
            ? "divide-primary-foreground/20 border-primary-foreground/20"
            : "divide-foreground/10 border-foreground/10",
        )}
      >
        <Button variant="ghost" onClick={open} className={action}>
          Ouvrir
        </Button>
        <Button
          variant="ghost"
          onClick={save}
          loading={saving}
          className={action}
        >
          Enregistrer sous…
        </Button>
      </div>
    </div>
  );
}

export function LinkPreviewCard({
  url,
  preview,
  mine,
}: {
  url: string;
  preview: LinkPreview;
  mine: boolean;
}) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className={cn(
        "flex w-72 max-w-full flex-col overflow-hidden rounded-xl transition-colors sm:w-80",
        mine
          ? "bg-black/15 hover:bg-black/20"
          : "bg-foreground/5 hover:bg-foreground/8",
      )}
    >
      {preview.image && (
        <span className="relative aspect-[1.91/1] w-full bg-black/20">
          <Image
            src={preview.image}
            alt=""
            fill
            unoptimized
            sizes="320px"
            className="object-cover"
          />
        </span>
      )}
      <span className="flex flex-col gap-1 px-3 py-2.5">
        <span className="line-clamp-2 text-sm leading-snug font-semibold">
          {preview.title}
        </span>
        {preview.description && (
          <span
            className={cn(
              "line-clamp-2 text-[13px] leading-snug",
              mine ? "text-primary-foreground/80" : "text-muted-foreground",
            )}
          >
            {preview.description}
          </span>
        )}
        <span
          className={cn(
            "truncate text-xs",
            mine ? "text-primary-foreground/70" : "text-muted-foreground",
          )}
        >
          {hostname(url)}
        </span>
      </span>
    </a>
  );
}
