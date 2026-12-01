export type LandingFeature = { title: string; description: string };

type LandingImage = {
  name: string;
  width: number;
  height: number;
  alt: string;
};

export type LandingSection = {
  id: string;
  title: [string, string];
  description: string;
  main: LandingImage;
  overlay: LandingImage & { className: string };
  features: LandingFeature[];
};

export const LANDING_HERO = {
  eyebrow: "Calendrier, tâches et planning d’équipe",
  lines: [
    ["Moins", "de", "bruit."],
    ["Plus", "d’avance."],
  ],
  description:
    "L’application gratuite qui réunit vos événements, vos tâches et votre équipe, synchronisée avec Google Calendar.",
} as const;

export const LANDING_INTRO = {
  title: "Un seul espace pour votre semaine.",
  description:
    "Avenoir réunit ce qui était éparpillé, pour que vous sachiez à tout moment quoi faire ensuite.",
} as const;

export const LANDING_FIGURES = [
  {
    fig: "FIG 0.1",
    title: "Tout au même endroit",
    description:
      "Événements, tâches et équipe partagent le même espace. Plus besoin de passer d’un outil à l’autre.",
  },
  {
    fig: "FIG 0.2",
    title: "Organisé par contexte",
    description:
      "Séparez le personnel et le travail avec des espaces et des catégories qui gardent chaque chose à sa place.",
  },
  {
    fig: "FIG 0.3",
    title: "Pensé pour avancer",
    description:
      "Glissez, cochez, filtrez. Les gestes sont directs pour que planifier ne devienne pas une tâche de plus.",
  },
] as const;

export const LANDING_SECTIONS: LandingSection[] = [
  {
    id: "calendrier",
    title: ["Calendrier", "d’équipe"],
    description:
      "Passez du jour au mois en un clic. Cliquez sur un créneau pour créer un événement et faites-le glisser pour le déplacer au quart d’heure près.",
    main: {
      name: "calendar-month",
      width: 2880,
      height: 2000,
      alt: "Vue mois du calendrier Avenoir avec les événements colorés par catégorie",
    },
    overlay: {
      name: "event-dialog",
      alt: "Fenêtre de création d’un événement dans Avenoir",
      width: 1024,
      height: 1480,
      className: "w-[58%] sm:w-[400px]",
    },
    features: [
      {
        title: "Jour, semaine et mois",
        description:
          "Trois vues pour zoomer sur une journée ou prendre du recul sur le mois.",
      },
      {
        title: "Glisser-déposer",
        description:
          "Déplacez événements et tâches, avec la nouvelle heure affichée pendant le geste.",
      },
      {
        title: "Tâches dans la grille",
        description:
          "Une tâche datée apparaît à son heure, ou sur la ligne Journée si elle n’en a pas.",
      },
      {
        title: "Panneau À venir",
        description:
          "Un mini-calendrier et vos prochains événements, à portée de main.",
      },
      {
        title: "Statuts d’événement",
        description:
          "Confirmé, À confirmer ou Annulé : l’état se voit directement sur la carte.",
      },
      {
        title: "Filtre par catégorie",
        description:
          "Affichez seulement ce qui compte, et masquez les tâches en un clic.",
      },
    ],
  },
  {
    id: "taches",
    title: ["Gestion", "des tâches"],
    description:
      "Suivez votre travail en tableau ou en liste. Priorités, échéances et responsables restent visibles, sans ouvrir chaque tâche.",
    main: {
      name: "tasks",
      width: 2320,
      height: 1800,
      alt: "Tableau des tâches Avenoir organisé en colonnes avec priorités et échéances",
    },
    overlay: {
      name: "task-detail",
      alt: "Détail d’une tâche Avenoir avec responsable, priorité et échéance",
      width: 892,
      height: 1964,
      className: "w-[58%] sm:w-[400px]",
    },
    features: [
      {
        title: "Tableau ou liste",
        description:
          "Changez de vue selon le moment, et glissez une tâche d’une colonne à l’autre.",
      },
      {
        title: "Filtres combinés",
        description:
          "Croisez échéance, personne assignée, priorité, catégorie et recherche.",
      },
      {
        title: "Ajout rapide",
        description:
          "Créez une tâche directement dans sa colonne, sans ouvrir de fenêtre.",
      },
      {
        title: "Tâches en retard",
        description:
          "Une échéance dépassée se repère tout de suite et se retrouve via un filtre.",
      },
      {
        title: "Tri par colonne",
        description: "Rangez une colonne par priorité ou par échéance.",
      },
      {
        title: "Modifications en un clic",
        description:
          "Changez la priorité, la personne ou l’échéance depuis la carte.",
      },
    ],
  },
  {
    id: "equipe",
    title: ["Charge", "de l’équipe"],
    description:
      "Voyez qui est disponible maintenant et la charge de chacun sur la semaine, avant de planifier quoi que ce soit.",
    main: {
      name: "team-page",
      width: 3000,
      height: 1600,
      alt: "Page équipe d’Avenoir avec la disponibilité et la charge de chaque membre",
    },
    overlay: {
      name: "member-sheet",
      alt: "Fiche d’un membre de l’équipe avec ses horaires et ses prochains événements",
      width: 892,
      height: 2164,
      className: "w-[58%] sm:w-[400px]",
    },
    features: [
      {
        title: "Disponibilité automatique",
        description:
          "Le statut suit le calendrier : occupé pendant un événement, absent en congé.",
      },
      {
        title: "Charge de la semaine",
        description:
          "Le temps planifié de chaque membre, jour par jour et en un coup d’œil.",
      },
      {
        title: "Cartes ou liste",
        description:
          "Une vue visuelle ou un tableau triable, selon ce que vous cherchez.",
      },
      {
        title: "Recherche et équipes",
        description:
          "Retrouvez quelqu’un par nom, rôle ou ville, ou filtrez par équipe.",
      },
      {
        title: "Fiche membre",
        description:
          "Les coordonnées, les horaires, les prochains événements et les tâches de chacun.",
      },
      {
        title: "Contact direct",
        description:
          "Copiez une adresse, envoyez un email ou appelez depuis la fiche.",
      },
    ],
  },
  {
    id: "espaces",
    title: ["Espaces", "de travail"],
    description:
      "Gardez un espace personnel et créez-en d’autres pour vos équipes. Des catégories en couleur montrent où part votre temps.",
    main: {
      name: "categories",
      width: 2320,
      height: 1800,
      alt: "Catégories en couleur et répartition du temps de la semaine dans Avenoir",
    },
    overlay: {
      name: "workspaces",
      alt: "Sélecteur d’espaces de travail personnel et d’équipe",
      width: 576,
      height: 488,
      className: "top-10! bottom-auto! w-[70%] rounded-xl sm:w-[400px]",
    },
    features: [
      {
        title: "Espaces de travail",
        description:
          "Changez d’espace depuis le logo. Chacun garde ses événements et ses tâches.",
      },
      {
        title: "Catégories en couleur",
        description:
          "Créez, dupliquez et colorez vos catégories pour vos événements et vos tâches.",
      },
      {
        title: "Répartition du temps",
        description:
          "Un graphique montre la part de chaque catégorie sur la semaine.",
      },
      {
        title: "Tableau de bord",
        description:
          "L’agenda du jour, votre charge et les tâches prioritaires sur un écran.",
      },
      {
        title: "Thème et accent",
        description:
          "Clair, sombre ou système, avec la couleur d’accent de votre choix.",
      },
      {
        title: "Réglages du calendrier",
        description:
          "Vue par défaut, début de journée, week-ends et format de l’heure.",
      },
    ],
  },
];

export const LANDING_INTEGRATIONS = {
  title: "Intégrations et calendriers",
  description:
    "Connectez Google Calendar pour tout retrouver dans une seule vue de votre semaine. Outlook et Apple Calendar arrivent bientôt.",
  items: [
    { label: "Google Calendar", detail: "Vos agendas Google", available: true },
    {
      label: "Microsoft Outlook",
      detail: "Vos agendas Outlook",
      available: false,
    },
    {
      label: "Apple Calendar",
      detail: "Vos événements iCloud",
      available: false,
    },
  ],
} as const;

export const LANDING_INTEGRATION_BENEFITS = [
  {
    title: "Un seul agenda",
    description: "Vos rendez-vous externes rejoignent votre semaine Avenoir.",
  },
  {
    title: "À côté de vos tâches",
    description: "Événements et tâches se lisent dans la même grille.",
  },
  {
    title: "Votre équipe au courant",
    description: "La disponibilité de chacun suit son calendrier.",
  },
];

export const LANDING_ABOUT = {
  title: "À propos d’Avenoir",
  purpose:
    "Avenoir est une application de planification. Elle réunit votre calendrier, vos tâches et la messagerie de votre équipe dans un seul espace, pour organiser votre semaine et savoir quoi faire ensuite.",
} as const;

export const LANDING_CHANGELOG = [
  {
    title: "Tâches dans le calendrier",
    description:
      "Vos tâches datées s’affichent dans la grille. Cochez-les ou déplacez-les directement.",
    date: "OCT. 2026",
  },
  {
    title: "Espaces de travail",
    description:
      "Un espace personnel et d’autres par contexte, chacun avec ses propres données.",
    date: "OCT. 2026",
  },
  {
    title: "Nouveau thème sombre",
    description:
      "Une palette repensée, plus de hiérarchie et des couleurs d’événements plus lisibles.",
    date: "OCT. 2026",
  },
  {
    title: "Tableau et liste",
    description:
      "Suivez vos tâches en colonnes ou en liste, avec filtres et glisser-déposer.",
    date: "OCT. 2026",
  },
];
