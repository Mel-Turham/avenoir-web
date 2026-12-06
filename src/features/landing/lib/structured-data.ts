import { SITE, siteUrl } from "@/core/config/site";
import { LEGAL } from "@/features/legal/legal.constants";

const PRODUCT_TERMS = [
  "calendrier",
  "gestion des tâches",
  "planning d’équipe",
  "espaces de travail",
];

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
      knowsAbout: PRODUCT_TERMS,
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: LEGAL.contactEmail,
        availableLanguage: ["French", "English"],
      },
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
      keywords: PRODUCT_TERMS.join(", "),
      operatingSystem: "Web",
      inLanguage: "fr-FR",
      image: siteUrl(SITE.ogImage.url),
      featureList: [
        "Calendrier en vue jour, semaine et mois",
        "Gestion de tâches et priorités",
        "Catégories personnalisées",
        "Espaces de travail partagés en équipe",
        "Synchronisation Google Calendar et Outlook",
        "Messagerie d’équipe en temps réel",
        "Boîtes mail Outlook, Gmail et IMAP",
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
