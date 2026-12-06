export const SITE = {
  name: "Avenoir",
  descriptor: "Avenoir, application de planification",
  url: (
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://avenoir.melturham.me"
  ).replace(/\/$/, ""),
  locale: "fr_FR",
  title: "Avenoir · Tâches, calendrier et équipe dans un seul espace",
  description:
    "Avenoir rassemble votre semaine, vos priorités et votre équipe dans une seule application : calendrier, tâches, catégories et espaces de travail partagés.",
  keywords: [
    "Avenoir",
    "calendrier",
    "gestion de tâches",
    "planification",
    "agenda d’équipe",
    "espace de travail",
    "productivité",
    "Google Calendar",
    "Outlook",
  ],
  author: { name: "Mel Turham" },
  ogImage: {
    url: "/brand/og-image.jpg",
    width: 2400,
    height: 1260,
    type: "image/jpeg",
    alt: "Page d’accueil d’Avenoir : « Moins de bruit. Plus d’avance. » au-dessus du calendrier en vue semaine",
  },
} as const;

export const siteUrl = (path = "/") => new URL(path, SITE.url).toString();
