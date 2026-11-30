import { SITE, siteUrl } from "@/core/config/site";

export const landingStructuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": siteUrl("/#organization"),
      name: SITE.name,
      alternateName: SITE.descriptor,
      url: SITE.url,
      logo: siteUrl("/brand/logo-512.png"),
      founder: { "@type": "Person", name: SITE.author.name },
    },
    {
      "@type": "WebSite",
      "@id": siteUrl("/#website"),
      name: SITE.name,
      url: SITE.url,
      inLanguage: "fr-FR",
      publisher: { "@id": siteUrl("/#organization") },
    },
    {
      "@type": "SoftwareApplication",
      "@id": siteUrl("/#app"),
      name: SITE.name,
      alternateName: SITE.descriptor,
      url: SITE.url,
      description: SITE.description,
      applicationCategory: "BusinessApplication",
      applicationSubCategory: "Calendrier et gestion de tâches",
      operatingSystem: "Web",
      inLanguage: "fr-FR",
      image: siteUrl(SITE.ogImage.url),
      featureList: [
        "Calendrier en vue jour, semaine et mois",
        "Gestion de tâches et priorités",
        "Catégories personnalisées",
        "Espaces de travail partagés en équipe",
        "Synchronisation Google Calendar",
        "Messagerie d’équipe en temps réel",
      ],
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "EUR",
      },
      publisher: { "@id": siteUrl("/#organization") },
    },
  ],
};
