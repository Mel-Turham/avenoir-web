import { addDays, startOfDay } from "date-fns";
import type { Task, TaskPriority } from "@/features/tasks/types";

const BOARD_IDS = [
  "todo",
  "in_progress",
  "review",
  "blocked",
  "testing",
  "ready",
] as const;

const TITLES: Record<(typeof BOARD_IDS)[number], string[]> = {
  todo: [
    "Définir le périmètre du prochain sprint",
    "Lister les besoins pour l'onboarding",
    "Préparer le backlog de la semaine",
    "Rédiger le brief de la nouvelle fonctionnalité",
    "Identifier les points de friction utilisateur",
    "Collecter les retours du support client",
    "Planifier l'atelier produit",
    "Prioriser les améliorations UX",
    "Cartographier les parcours clés",
    "Rassembler les assets pour la campagne",
    "Prévoir les créneaux de démo interne",
    "Documenter les hypothèses produit",
    "Estimer la charge du module notifications",
    "Clarifier les critères d'acceptation",
    "Créer le gabarit de compte-rendu",
    "Organiser la revue de roadmap",
    "Lister les dépendances techniques",
    "Préparer les questions pour l'entretien client",
    "Définir les indicateurs de suivi",
    "Planifier la mise à jour du contenu",
  ],
  in_progress: [
    "Concevoir le tableau de bord équipe",
    "Intégrer les filtres de tâches avancés",
    "Mettre à jour les composants du design system",
    "Optimiser les performances de la vue Kanban",
    "Développer le panneau de détails des tâches",
    "Rédiger la documentation API interne",
    "Implémenter la recherche globale",
    "Améliorer le responsive du calendrier",
    "Créer les états vides des pages principales",
    "Affiner les animations de déplacement",
    "Connecter les préférences utilisateur",
    "Structurer les données des espaces de travail",
    "Revoir la hiérarchie typographique",
    "Mettre en place les notifications in-app",
    "Adapter les formulaires de création",
    "Travailler sur l'accessibilité clavier",
    "Finaliser l'intégration du profil membre",
    "Configurer le suivi des erreurs front-end",
    "Préparer les scénarios de test fonctionnel",
    "Nettoyer les styles hérités",
  ],
  review: [
    "Relire la proposition de refonte accueil",
    "Valider le wording des actions principales",
    "Vérifier la cohérence des icônes",
    "Contrôler les marges et espacements",
    "Revoir le flux de création de board",
    "Examiner les messages d'erreur formulaires",
    "Comparer les variantes de couleurs",
    "Valider la structure des cartes tâches",
    "Relire la copie de la page paramètres",
    "Contrôler les états hover et focus",
    "Vérifier l'alignement des colonnes Kanban",
    "Revoir le comportement mobile des dialogues",
    "Valider les libellés des filtres",
    "Inspecter les contrastes de texte",
    "Relire le guide de contribution",
    "Vérifier les règles de tri des tâches",
    "Contrôler les formats de date et heure",
    "Revoir le rendu des avatars membres",
    "Valider les transitions entre vues",
    "Relire le plan de mise en production",
  ],
  blocked: [
    "Attendre la validation du nouveau logo",
    "Débloquer l'accès à l'environnement de test",
    "Clarifier la règle métier des rappels",
    "Obtenir les textes définitifs marketing",
    "Résoudre le conflit de dépendances",
    "Attendre le retour sur le contrat client",
    "Confirmer le format d'export attendu",
    "Lever l'ambiguïté sur les permissions",
    "Patienter pour l'accès aux métriques analytics",
    "Valider le choix du fournisseur email",
    "Attendre la maquette finale mobile",
    "Clarifier le périmètre de la migration",
    "Obtenir l'accord sur la palette secondaire",
    "Résoudre le problème de build CI",
    "Attendre la décision sur la tarification",
    "Confirmer la disponibilité de l'API partenaire",
    "Lever le blocage sur le compte de démo",
    "Attendre la revue sécurité",
    "Clarifier le besoin de notifications push",
    "Obtenir les données de test manquantes",
  ],
  testing: [
    "Tester le glisser-déposer entre colonnes",
    "Vérifier la création de tâches rapides",
    "Contrôler le filtrage par échéance",
    "Tester le changement de vue Kanban/Liste",
    "Valider l'ouverture des détails de tâche",
    "Vérifier la persistance des colonnes",
    "Tester la création d'un nouveau board",
    "Contrôler le toggle de complétion",
    "Valider les sélecteurs d'assignation",
    "Tester les raccourcis clavier du dialogue",
    "Vérifier l'affichage sur petit écran",
    "Contrôler les animations de survol",
    "Tester les cas sans date d'échéance",
    "Valider le tri par priorité",
    "Vérifier les états de chargement",
    "Tester la modification d'une tâche existante",
    "Contrôler les tooltips et libellés",
    "Valider la cohérence des compteurs",
    "Tester le comportement multi-espaces",
    "Vérifier les régressions visuelles",
  ],
  ready: [
    "Préparer la démonstration client",
    "Finaliser les notes de version",
    "Packager les changements UI validés",
    "Préparer le message d'annonce interne",
    "Aligner l'équipe sur le plan de livraison",
    "Consolider les retours de revue",
    "Mettre à jour le tableau de suivi projet",
    "Préparer le support de formation",
    "Partager le récapitulatif des améliorations",
    "Valider la checklist de mise en ligne",
    "Préparer les captures pour la documentation",
    "Organiser le point de passage de relais",
    "Confirmer le créneau de publication",
    "Rassembler les éléments de communication",
    "Mettre à jour les statuts d'avancement",
    "Préparer le suivi post-livraison",
    "Vérifier la liste des tâches prêtes",
    "Compiler les décisions de la semaine",
    "Préparer le briefing de l'équipe support",
    "Planifier le prochain point d'étape",
  ],
};

const DESCRIPTIONS = [
  "Action à traiter avec l'équipe concernée.",
  "Point de suivi pour avancer sur le projet en cours.",
  "Tâche planifiée dans le cadre du sprint actuel.",
  "Élément à coordonner avec les parties prenantes.",
  "Sujet à documenter pour garder une trace claire.",
];

const CATEGORIES = [
  "cat-meeting",
  "cat-focus",
  "cat-client",
  "cat-personal",
  "cat-sport",
  "cat-leave",
];
const ASSIGNEES = ["m-1", "m-2", "m-3", "m-4", "m-5", "m-6", "m-7", "m-8"];
const PRIORITIES: TaskPriority[] = ["low", "medium", "high"];
const TIMES = ["08:00", "09:30", "11:00", "14:00", "16:30", undefined];

export function createMockTasks(now: Date): Task[] {
  const today = startOfDay(now);
  const due = (days: number) => addDays(today, days);

  let n = 0;
  const tasks: Task[] = [];
  for (const status of BOARD_IDS) {
    for (let i = 0; i < 20; i++) {
      n += 1;
      const dueOffset = ((n * 3) % 21) - 5;
      const withDate = n % 4 !== 0;
      tasks.push({
        id: `task-${n}`,
        title: TITLES[status][i],
        description: DESCRIPTIONS[(n + i) % DESCRIPTIONS.length],
        status,
        priority: PRIORITIES[(n + i) % PRIORITIES.length],
        completed: false,
        dueDate: withDate ? due(dueOffset) : undefined,
        dueTime: withDate ? TIMES[(n + i) % TIMES.length] : undefined,
        categoryId: CATEGORIES[(n + i) % CATEGORIES.length],
        assigneeId: ASSIGNEES[(n + i) % ASSIGNEES.length],
      });
    }
  }
  return tasks;
}
