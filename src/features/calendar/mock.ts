import {
  addDays,
  setHours,
  setMinutes,
  startOfDay,
  startOfWeek,
} from "date-fns";
import type { CalendarEvent, EventStatus } from "@/features/calendar/types";
import { mockMembers } from "@/features/team/mock";

const ALL = mockMembers.map((m) => m.id);

type Template = {
  title: string;
  start: [number, number];
  end: [number, number];
  categoryId: string;
  attendeeIds?: string[];
  location?: string;
  description?: string;
  biweekly?: boolean;
  status?: EventStatus;
};

const WEEK_TEMPLATES: Record<number, Template[]> = {
  0: [
    {
      title: "Stand-up design",
      start: [10, 0],
      end: [10, 30],
      categoryId: "cat-meeting",
      attendeeIds: ["m-2", "m-3", "m-6"],
      location: "Figma",
    },
    {
      title: "Point backend",
      start: [11, 30],
      end: [12, 0],
      categoryId: "cat-meeting",
      attendeeIds: ["m-3", "m-4", "m-7"],
      location: "Google Meet",
      description: "Alignement sur les endpoints à livrer cette semaine.",
    },
    {
      title: "Séance de yoga",
      start: [12, 15],
      end: [13, 0],
      categoryId: "cat-sport",
      attendeeIds: ["m-2", "m-8"],
      location: "Studio Zen",
    },
    {
      title: "Support clients prioritaires",
      start: [15, 30],
      end: [16, 30],
      categoryId: "cat-client",
      attendeeIds: ["m-8", "m-5"],
      location: "Zendesk",
      description: "Traitement des tickets ouverts depuis vendredi.",
    },
    {
      title: "Standup quotidien",
      start: [9, 0],
      end: [9, 15],
      categoryId: "cat-meeting",
      attendeeIds: ALL,
      location: "Google Meet",
    },
    {
      title: "Deep work Roadmap",
      start: [9, 30],
      end: [11, 30],
      categoryId: "cat-focus",
      attendeeIds: ["m-1"],
    },
    {
      title: "Planification de la semaine",
      start: [14, 0],
      end: [15, 0],
      categoryId: "cat-meeting",
      attendeeIds: ALL,
      location: "Salle Atlas",
      description: "Priorités de la semaine et répartition des tâches.",
    },
    {
      title: "Revue des emails",
      start: [17, 0],
      end: [17, 30],
      categoryId: "cat-personal",
      attendeeIds: ["m-1"],
    },
  ],
  1: [
    {
      title: "Sprint planning",
      start: [14, 0],
      end: [15, 30],
      categoryId: "cat-meeting",
      attendeeIds: ALL,
      location: "Salle Atlas",
      description: "Découpage des tickets et engagement de l'équipe.",
    },
    {
      title: "Atelier UX",
      start: [9, 30],
      end: [11, 30],
      categoryId: "cat-focus",
      attendeeIds: ["m-2", "m-6"],
      location: "Salle Horizon",
      description: "Parcours d'onboarding et tests utilisateurs.",
    },
    {
      title: "Revue de code",
      start: [16, 30],
      end: [17, 15],
      categoryId: "cat-meeting",
      attendeeIds: ["m-3", "m-4", "m-7"],
      location: "GitHub",
    },
    {
      title: "Relance Studio Nova",
      start: [9, 30],
      end: [10, 0],
      categoryId: "cat-client",
      attendeeIds: ["m-5"],
    },
    {
      title: "Standup quotidien",
      start: [9, 0],
      end: [9, 15],
      categoryId: "cat-meeting",
      attendeeIds: ALL,
      location: "Google Meet",
    },
    {
      title: "Revue design du calendrier",
      start: [10, 0],
      end: [11, 0],
      categoryId: "cat-meeting",
      attendeeIds: ["m-1", "m-2", "m-3"],
      location: "Figma",
    },
    {
      title: "Appel fournisseur",
      start: [10, 30],
      end: [11, 15],
      categoryId: "cat-client",
      attendeeIds: ["m-1", "m-5"],
    },
    {
      title: "Déjeuner avec Sarah",
      start: [12, 30],
      end: [13, 30],
      categoryId: "cat-personal",
      attendeeIds: ["m-1", "m-2"],
      location: "Café Lumière",
    },
    {
      title: "1:1 avec Lucas",
      start: [16, 0],
      end: [16, 30],
      categoryId: "cat-meeting",
      attendeeIds: ["m-1", "m-3"],
    },
  ],
  2: [
    {
      title: "Pair programming",
      start: [14, 0],
      end: [15, 30],
      categoryId: "cat-focus",
      attendeeIds: ["m-3", "m-4"],
      location: "VS Code Live Share",
    },
    {
      title: "Call partenaire Orbit",
      start: [11, 0],
      end: [11, 45],
      categoryId: "cat-client",
      attendeeIds: ["m-1", "m-5", "m-8"],
      location: "Zoom",
      description:
        "Point d'avancement sur l'intégration et le calendrier de livraison.",
    },
    {
      title: "Football entre collègues",
      start: [19, 0],
      end: [20, 0],
      categoryId: "cat-sport",
      attendeeIds: ["m-3", "m-5", "m-7"],
      location: "Urban Soccer",
    },
    {
      title: "Analyse des métriques",
      start: [13, 30],
      end: [14, 0],
      categoryId: "cat-focus",
      attendeeIds: ["m-6"],
    },
    {
      title: "Standup quotidien",
      start: [9, 0],
      end: [9, 15],
      categoryId: "cat-meeting",
      attendeeIds: ALL,
      location: "Google Meet",
    },
    {
      title: "Deep work Specs API",
      start: [9, 30],
      end: [12, 0],
      categoryId: "cat-focus",
      attendeeIds: ["m-1", "m-4"],
    },
    {
      title: "Atelier produit",
      start: [14, 0],
      end: [16, 0],
      categoryId: "cat-meeting",
      attendeeIds: ALL,
      location: "Salle Atlas",
      description: "Atelier de priorisation des fonctionnalités du MVP.",
    },
    {
      title: "Salle de sport",
      start: [18, 30],
      end: [19, 30],
      categoryId: "cat-sport",
      attendeeIds: ["m-1"],
      location: "Basic-Fit",
    },
  ],
  3: [
    {
      title: "Revue du design system",
      start: [9, 30],
      end: [10, 30],
      categoryId: "cat-meeting",
      attendeeIds: ["m-2", "m-3", "m-7"],
      location: "Figma",
    },
    {
      title: "Formation sécurité",
      start: [15, 0],
      end: [16, 30],
      categoryId: "cat-focus",
      attendeeIds: ["m-4", "m-7", "m-6"],
      location: "Salle Horizon",
      description:
        "Bonnes pratiques d'authentification et gestion des secrets.",
    },
    {
      title: "Rendez-vous dentiste",
      start: [8, 0],
      end: [8, 45],
      categoryId: "cat-personal",
      attendeeIds: ["m-4"],
    },
    {
      title: "Webinaire marketing",
      start: [13, 0],
      end: [14, 0],
      categoryId: "cat-meeting",
      attendeeIds: ["m-5", "m-8"],
      location: "Livestorm",
    },
    {
      title: "Standup quotidien",
      start: [9, 0],
      end: [9, 15],
      categoryId: "cat-meeting",
      attendeeIds: ALL,
      location: "Google Meet",
    },
    {
      title: "Point client Studio Nova",
      start: [11, 0],
      end: [12, 0],
      categoryId: "cat-client",
      attendeeIds: ["m-1", "m-2", "m-5"],
      location: "Zoom",
      description: "Présentation des maquettes et retours.",
    },
    {
      title: "Rédaction des specs",
      start: [14, 30],
      end: [16, 30],
      categoryId: "cat-focus",
      attendeeIds: ["m-1"],
    },
    {
      title: "Démo client Orbit",
      start: [16, 30],
      end: [17, 30],
      categoryId: "cat-client",
      attendeeIds: ["m-1", "m-4"],
      biweekly: true,
    },
  ],
  4: [
    {
      title: "Point RH",
      start: [14, 30],
      end: [15, 15],
      categoryId: "cat-meeting",
      attendeeIds: ["m-1", "m-8"],
      location: "Salle Horizon",
    },
    {
      title: "Déjeuner client Orbit",
      start: [12, 15],
      end: [13, 45],
      categoryId: "cat-client",
      attendeeIds: ["m-1", "m-5"],
      location: "Bistrot Paul",
      description: "Déjeuner de suivi avec l'équipe Orbit.",
    },
    {
      title: "Revue de la semaine",
      start: [15, 30],
      end: [16, 0],
      categoryId: "cat-meeting",
      attendeeIds: ["m-1", "m-2", "m-4", "m-6"],
      location: "Google Meet",
    },
    {
      title: "Apéro d'équipe",
      start: [17, 30],
      end: [19, 0],
      categoryId: "cat-personal",
      attendeeIds: ALL,
      location: "Le Comptoir",
      biweekly: true,
    },
    {
      title: "Standup quotidien",
      start: [9, 0],
      end: [9, 15],
      categoryId: "cat-meeting",
      attendeeIds: ALL,
      location: "Google Meet",
    },
    {
      title: "Deep work Tests",
      start: [9, 30],
      end: [11, 0],
      categoryId: "cat-focus",
      attendeeIds: ["m-3", "m-4"],
    },
    {
      title: "Déjeuner d'équipe",
      start: [12, 30],
      end: [14, 0],
      categoryId: "cat-personal",
      attendeeIds: ALL,
      location: "Le Comptoir",
      biweekly: true,
    },
    {
      title: "Rétrospective",
      start: [16, 0],
      end: [17, 0],
      categoryId: "cat-meeting",
      attendeeIds: ALL,
      location: "Salle Atlas",
    },
  ],
  5: [
    {
      title: "Randonnée en forêt",
      start: [8, 30],
      end: [12, 30],
      categoryId: "cat-sport",
      attendeeIds: ["m-3", "m-5", "m-7"],
      location: "Forêt de Fontainebleau",
      biweekly: true,
    },
    {
      title: "Cinéma",
      start: [20, 0],
      end: [22, 0],
      categoryId: "cat-personal",
      attendeeIds: ["m-1", "m-2"],
      location: "UGC Les Halles",
      biweekly: true,
    },
    {
      title: "Course à pied",
      start: [9, 0],
      end: [10, 15],
      categoryId: "cat-sport",
      attendeeIds: ["m-1"],
      location: "Parc des Buttes-Chaumont",
    },
    {
      title: "Marché & courses",
      start: [11, 0],
      end: [12, 0],
      categoryId: "cat-personal",
      attendeeIds: ["m-1"],
      biweekly: true,
    },
  ],
  6: [
    {
      title: "Footing dominical",
      start: [9, 0],
      end: [10, 0],
      categoryId: "cat-sport",
      attendeeIds: ["m-4", "m-6"],
      location: "Parc de la Tête d'Or",
    },
    {
      title: "Préparation de la semaine",
      start: [18, 0],
      end: [18, 30],
      categoryId: "cat-personal",
      attendeeIds: ["m-1"],
    },
    {
      title: "Brunch en famille",
      start: [11, 30],
      end: [13, 30],
      categoryId: "cat-personal",
      attendeeIds: ["m-1"],
      biweekly: true,
    },
  ],
};

function at(day: Date, [h, m]: [number, number]) {
  return setMinutes(setHours(day, h), m);
}

export function createMockEvents(now: Date): CalendarEvent[] {
  const events: CalendarEvent[] = [];
  const thisWeek = startOfWeek(now, { weekStartsOn: 1 });
  let id = 0;

  for (let week = -3; week <= 4; week++) {
    const weekStart = addDays(thisWeek, week * 7);

    for (let dayIndex = 0; dayIndex < 7; dayIndex++) {
      const day = addDays(weekStart, dayIndex);

      for (const t of WEEK_TEMPLATES[dayIndex] ?? []) {
        if (t.biweekly && week % 2 !== 0) continue;
        events.push({
          id: `evt-${++id}`,
          title: t.title,
          description: t.description,
          location: t.location,
          start: at(day, t.start),
          end: at(day, t.end),
          allDay: false,
          categoryId: t.categoryId,
          attendeeIds: t.attendeeIds ?? ["m-1"],
          status: t.status ?? "confirmed",
        });
      }
    }
  }

  const today = startOfDay(now);
  const allDay = (
    title: string,
    from: number,
    to: number,
    categoryId: string,
    attendeeIds: string[],
  ): CalendarEvent => ({
    id: `evt-${++id}`,
    title,
    start: addDays(today, from),
    end: addDays(today, to),
    allDay: true,
    categoryId,
    attendeeIds,
    status: "confirmed",
  });

  events.push(
    allDay("Congé de Lucas", 1, 3, "cat-leave", ["m-3"]),
    allDay("Anniversaire de Sarah", 2, 2, "cat-personal", ALL),
    allDay("Lancement bêta", 9, 9, "cat-meeting", ALL),
    allDay("Séminaire d'équipe", 15, 16, "cat-meeting", ALL),
    allDay("Congé de Hugo", -6, -4, "cat-leave", ["m-5"]),
    allDay("Congé de Sarah", 5, 7, "cat-leave", ["m-2"]),
    allDay("Congé de Clara", -2, -1, "cat-leave", ["m-8"]),
    allDay("Conférence React Paris", 11, 12, "cat-focus", [
      "m-3",
      "m-4",
      "m-7",
    ]),
    allDay("Deadline du MVP", 20, 20, "cat-meeting", ALL),
    allDay("Salon Produit & Design", 4, 4, "cat-client", ["m-1", "m-2", "m-5"]),
  );

  events.push({
    id: `evt-${++id}`,
    title: "Entretien candidat",
    start: at(today, [15, 0]),
    end: at(today, [15, 45]),
    allDay: false,
    categoryId: "cat-meeting",
    attendeeIds: ["m-1", "m-4"],
    status: "tentative",
  });

  events.push(
    {
      id: `evt-${++id}`,
      title: "Atelier roadmap annulé",
      description: "Reporté à la semaine prochaine.",
      start: at(addDays(today, 1), [16, 0]),
      end: at(addDays(today, 1), [17, 0]),
      allDay: false,
      categoryId: "cat-meeting",
      attendeeIds: ["m-1", "m-2", "m-6"],
      status: "cancelled",
    },
    {
      id: `evt-${++id}`,
      title: "Rendez-vous banque",
      start: at(addDays(today, 2), [10, 0]),
      end: at(addDays(today, 2), [10, 45]),
      allDay: false,
      categoryId: "cat-personal",
      location: "Agence centrale",
      attendeeIds: ["m-1"],
      status: "tentative",
    },
    {
      id: `evt-${++id}`,
      title: "Démo produit pour les investisseurs",
      description:
        "Présentation de la version bêta et des premiers retours utilisateurs.",
      start: at(addDays(today, 3), [10, 0]),
      end: at(addDays(today, 3), [11, 30]),
      allDay: false,
      categoryId: "cat-client",
      location: "Salle Atlas",
      attendeeIds: ["m-1", "m-2", "m-4", "m-5"],
      status: "confirmed",
    },
  );

  return events;
}
