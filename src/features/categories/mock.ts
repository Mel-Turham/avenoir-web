import type { Category } from "@/features/categories/types";

export const mockCategories: Category[] = [
  {
    id: "cat-meeting",
    name: "Réunion",
    color: "blue",
    description: "Réunions d'équipe et points de synchro",
  },
  {
    id: "cat-focus",
    name: "Travail concentré",
    color: "purple",
    description: "Blocs de travail sans interruption",
  },
  {
    id: "cat-client",
    name: "Client",
    color: "pink",
    description: "Rendez-vous et appels clients",
  },
  {
    id: "cat-personal",
    name: "Personnel",
    color: "green",
    description: "Pauses, déjeuners, rendez-vous perso",
  },
  {
    id: "cat-sport",
    name: "Sport",
    color: "orange",
    description: "Activité physique",
  },
  {
    id: "cat-leave",
    name: "Congé",
    color: "cyan",
    description: "Absences et jours off",
  },
];
