"use client";

import { Download04Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { ReactNode } from "react";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/core/api/api-error";
import {
  FileBadge,
  ImageGrid,
} from "@/features/chat/components/message-attachments";
import { formatFileSize } from "@/features/chat/lib/chat";
import type { Attachment } from "@/features/chat/types";
import {
  useAttachmentUrls,
  useDownloadAttachment,
} from "@/features/mail/hooks/use-mail-messages";
import type { MailAttachment } from "@/features/mail/types";
import { cn } from "@/lib/utils";

const isImage = (attachment: MailAttachment) =>
  attachment.contentType.startsWith("image/");

export function FileRow({
  name,
  size,
  action,
  className,
}: {
  name: string;
  size: number;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <li
      className={cn(
        "flex min-w-0 items-center gap-3 rounded-2xl border px-3 py-2.5",
        className,
      )}
    >
      <FileBadge name={name} />
      <span className="grid min-w-0 flex-1 leading-tight">
        <span className="truncate text-sm font-medium">{name}</span>
        <span className="text-xs text-muted-foreground tabular-nums">
          {formatFileSize(size)}
        </span>
      </span>
      {action}
    </li>
  );
}

export function MailAttachments({
  message,
}: {
  message: { accountId: string; id: string; attachments: MailAttachment[] };
}) {
  const { attachments } = message;
  const count = attachments.length;
  const images = attachments.filter(isImage);
  const files = attachments.filter((a) => !isImage(a));

  return (
    <section className="flex flex-col gap-2.5">
      <h2 className="text-xs font-medium text-muted-foreground">
        {count} pièce{count > 1 ? "s" : ""} jointe{count > 1 ? "s" : ""}
      </h2>
      {images.length > 0 && <MailImages message={message} images={images} />}
      {files.length > 0 && (
        <ul className="grid gap-2 sm:grid-cols-2">
          {files.map((attachment) => (
            <FileRow
              key={attachment.id}
              name={attachment.name}
              size={attachment.size}
              action={
                <DownloadButton message={message} attachment={attachment} />
              }
            />
          ))}
        </ul>
      )}
    </section>
  );
}

function MailImages({
  message,
  images,
}: {
  message: { accountId: string; id: string };
  images: MailAttachment[];
}) {
  const urls = useAttachmentUrls(message, images);
  const download = useDownloadAttachment();
  return (
    <ImageGrid
      className="rounded-md"
      onDownload={(image) => {
        const attachment = images.find((item) => item.id === image.id);
        if (!attachment) return;
        download.mutate(
          { message, attachment },
          {
            onError: (error) =>
              sileo.error({
                title: "Téléchargement impossible",
                description: ApiError.from(error).message,
              }),
          },
        );
      }}
      images={images.map(
        (image, index): Attachment => ({
          id: image.id,
          kind: "image",
          name: image.name,
          url: urls[index],
          size: image.size,
          mimeType: image.contentType,
        }),
      )}
    />
  );
}

function DownloadButton({
  message,
  attachment,
}: {
  message: { accountId: string; id: string };
  attachment: MailAttachment;
}) {
  const download = useDownloadAttachment();
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      loading={download.isPending}
      aria-label={`Télécharger ${attachment.name}`}
      className="text-muted-foreground"
      onClick={() =>
        download.mutate(
          { message, attachment },
          {
            onError: (error) =>
              sileo.error({
                title: "Téléchargement impossible",
                description: ApiError.from(error).message,
              }),
          },
        )
      }
    >
      <HugeiconsIcon icon={Download04Icon} />
    </Button>
  );
}
