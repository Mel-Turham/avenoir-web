import { sileo } from "sileo";
import type { Attachment } from "@/features/chat/types";
import { downloadFromUrl } from "@/lib/download";

export async function downloadAttachment(attachment: Attachment) {
  if (!attachment.url) {
    sileo.info({
      title: "Téléchargement indisponible",
      description: "Le fichier n'est pas encore prêt.",
    });
    return;
  }
  try {
    await downloadFromUrl(attachment.url, attachment.name);
  } catch {
    window.open(attachment.url, "_blank", "noopener");
  }
}
