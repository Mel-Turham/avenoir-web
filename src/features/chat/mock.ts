import type { Attachment, Conversation, Message } from "@/features/chat/types";
import { CURRENT_USER_ID } from "@/features/team/mock";
import type { ColorKey } from "@/lib/colors";

type Line = {
  by: number;
  body: string;
  ago: number;
  attachments?: Omit<Attachment, "id">[];
};

type Script = {
  kind: Conversation["kind"];
  with: number[];
  name?: string;
  description?: string;
  color?: ColorKey;
  pinned?: boolean;
  typing?: number;
  unread?: number;
  lines: Line[];
};

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const SCRIPTS: Script[] = [
  {
    kind: "group",
    with: [1, 2, 3, 4, 5, 6, 7],
    name: "Équipe produit",
    description:
      "Le canal de toute l’équipe : priorités de la semaine, démos et annonces. #avenoir",
    color: "purple",
    pinned: true,
    typing: 2,
    unread: 2,
    lines: [
      {
        by: 1,
        body: "Bonjour à tous ! La démo client est confirmée pour jeudi 14 h.",
        ago: DAY + 3 * HOUR,
      },
      {
        by: 3,
        body: "Parfait, je prépare l’environnement de staging d’ici mercredi.",
        ago: DAY + 2 * HOUR,
      },
      {
        by: 0,
        body: "Merci ! Concentrons-nous sur le parcours d’inscription et le board des tâches.",
        ago: DAY + HOUR,
      },
      {
        by: 1,
        body: "Voici les maquettes mises à jour pour l’onboarding.",
        ago: 3 * HOUR,
        attachments: [
          { kind: "image", name: "Onboarding – étape 1.png" },
          { kind: "image", name: "Onboarding – étape 2.png" },
        ],
      },
      {
        by: 2,
        body: "Super boulot Sarah 👏 Je m’occupe de l’intégration cet après-midi.",
        ago: 2 * HOUR,
      },
      {
        by: 4,
        body: "",
        ago: 40 * MINUTE,
        attachments: [{ kind: "audio", name: "Note vocale", duration: 42 }],
      },
      {
        by: 3,
        body: "Doc Figma à jour pour la démo 👉 https://www.figma.com/file/avenoir-demo",
        ago: 25 * MINUTE,
        attachments: [
          {
            kind: "link",
            name: "figma.com",
            url: "https://www.figma.com/file/avenoir-demo",
            preview: {
              siteName: "Figma",
              title: "Avenoir – Démo client",
              description:
                "Parcours d’inscription, board des tâches et vue calendrier.",
            },
          },
        ],
      },
      {
        by: 5,
        body: "Le récap des retours utilisateurs est prêt.",
        ago: 12 * MINUTE,
        attachments: [
          {
            kind: "file",
            name: "Retours_utilisateurs_novembre.pdf",
            size: 2_400_000,
            pages: 12,
            mimeType: "application/pdf",
          },
        ],
      },
    ],
  },
  {
    kind: "direct",
    with: [1],
    pinned: true,
    lines: [
      {
        by: 1,
        body: "Tu as un moment pour revoir les couleurs du dark mode ?",
        ago: 5 * HOUR,
      },
      {
        by: 0,
        body: "Oui, je regarde ça après le point de 15 h.",
        ago: 4 * HOUR,
      },
      {
        by: 0,
        body: "Il faut encore améliorer le contraste des badges.",
        ago: 3 * HOUR + 20 * MINUTE,
      },
    ],
  },
  {
    kind: "group",
    with: [1, 2, 5],
    name: "Design & Front",
    description: "Synchro entre le design et l’intégration.",
    color: "pink",
    lines: [
      {
        by: 2,
        body: "Le composant de calendrier est en review : https://github.com/avenoir/client/pull/42",
        ago: 2 * DAY,
        attachments: [
          {
            kind: "link",
            name: "github.com",
            url: "https://github.com/avenoir/client/pull/42",
            preview: {
              siteName: "GitHub",
              title: "feat(calendar): week view on mobile · Pull Request #42",
              description:
                "Enable the week view on small screens with horizontal scrolling and a sticky time gutter.",
            },
          },
        ],
      },
      {
        by: 0,
        body: "",
        ago: 2 * DAY - 28 * MINUTE,
        attachments: [
          {
            kind: "file",
            name: "Spec_fonctionnelle_calendrier_v3.docx",
            size: 184_000,
            pages: 4,
            mimeType:
              "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          },
        ],
      },
      {
        by: 0,
        body: "",
        ago: 2 * DAY - 29 * MINUTE,
        attachments: [
          {
            kind: "file",
            name: "Exports_maquettes_2026.zip",
            size: 46_000_000,
            mimeType: "application/zip",
          },
        ],
      },
      {
        by: 0,
        body: "Je joins la spec fonctionnelle et les exports.",
        ago: 2 * DAY - 30 * MINUTE,
      },
      {
        by: 1,
        body: "Je laisse mes commentaires ce soir.",
        ago: 2 * DAY - HOUR,
      },
      {
        by: 5,
        body: "Pensez à vérifier la vue mobile 🙏",
        ago: 6 * HOUR,
      },
    ],
  },
  {
    kind: "direct",
    with: [3],
    unread: 2,
    lines: [
      {
        by: 0,
        body: "Comment se passe la migration de l’API ?",
        ago: 26 * HOUR,
      },
      {
        by: 3,
        body: "Ça avance bien, il me reste les webhooks.",
        ago: 90 * MINUTE,
      },
      {
        by: 3,
        body: "On peut en parler aujourd’hui ?",
        ago: 85 * MINUTE,
      },
    ],
  },
  {
    kind: "direct",
    with: [2],
    lines: [
      {
        by: 2,
        body: "J’ai besoin d’un peu plus de temps pour la PR.",
        ago: 3 * DAY,
      },
      {
        by: 0,
        body: "Pas de souci, prends le temps qu’il faut.",
        ago: 3 * DAY - 10 * MINUTE,
      },
    ],
  },
  {
    kind: "direct",
    with: [4],
    lines: [
      { by: 4, body: "Excellente démo hier 🔥", ago: 4 * DAY },
      {
        by: 4,
        body: "",
        ago: 4 * DAY - 5 * MINUTE,
        attachments: [{ kind: "audio", name: "Note vocale", duration: 18 }],
      },
      { by: 0, body: "Merci Hugo, belle équipe !", ago: 4 * DAY - 30 * MINUTE },
    ],
  },
  {
    kind: "direct",
    with: [6],
    unread: 1,
    lines: [
      {
        by: 6,
        body: "Je cherche un binôme pour l’atelier de vendredi.",
        ago: 7 * HOUR,
      },
    ],
  },
];

export function createMockChat(
  workspaceKey: string,
  memberIds: string[],
  now: Date,
): { conversations: Conversation[]; messages: Message[] } {
  const others = memberIds.filter((id) => id !== CURRENT_USER_ID);
  const pick = (index: number) =>
    index === 0 ? CURRENT_USER_ID : others[index - 1];
  const conversations: Conversation[] = [];
  const messages: Message[] = [];

  SCRIPTS.forEach((script, scriptIndex) => {
    const participants = script.with.map(pick).filter(Boolean);
    if (participants.length !== script.with.length) return;
    if (script.kind === "group" && participants.length < 2) return;

    const id = `conv-${workspaceKey}-${scriptIndex}`;
    const memberSet = [CURRENT_USER_ID, ...participants];
    const oldest = Math.max(...script.lines.map((line) => line.ago));

    conversations.push({
      id,
      kind: script.kind,
      name: script.name,
      description: script.description,
      color: script.color,
      memberIds: memberSet,
      pinned: script.pinned ?? false,
      createdById: CURRENT_USER_ID,
      createdAt: new Date(now.getTime() - oldest - DAY).toISOString(),
      typingIds:
        script.typing !== undefined && pick(script.typing)
          ? [pick(script.typing)]
          : [],
    });

    const unreadFrom = script.lines.length - (script.unread ?? 0);
    script.lines.forEach((line, lineIndex) => {
      const authorId = pick(line.by);
      const readByMe = lineIndex < unreadFrom || authorId === CURRENT_USER_ID;
      messages.push({
        id: `${id}-m${lineIndex}`,
        conversationId: id,
        authorId,
        body: line.body,
        sentAt: new Date(now.getTime() - line.ago).toISOString(),
        attachments: (line.attachments ?? []).map((attachment, index) => ({
          ...attachment,
          id: `${id}-m${lineIndex}-a${index}`,
        })),
        readBy: memberSet.filter(
          (member) =>
            member === authorId ||
            (member === CURRENT_USER_ID
              ? readByMe
              : lineIndex < script.lines.length - 1),
        ),
      });
    });
  });

  return { conversations, messages };
}
