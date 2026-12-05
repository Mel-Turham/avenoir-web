import { APP_ROUTES } from "@/core/config/app-routes";
import { SITE, siteUrl } from "@/core/config/site";
import {
  LANDING_ABOUT,
  LANDING_CHANGELOG,
  LANDING_FIGURES,
  LANDING_HERO,
  LANDING_INTEGRATION_BENEFITS,
  LANDING_INTEGRATIONS,
  LANDING_INTRO,
  LANDING_SECTIONS,
} from "@/features/landing/lib/landing-content";

const KEY_LINKS = [
  `- [Créer un compte](${siteUrl(APP_ROUTES.auth.signup)})`,
  `- [Se connecter](${siteUrl(APP_ROUTES.auth.login)})`,
  `- [Politique de confidentialité](${siteUrl(APP_ROUTES.privacy)})`,
  `- [Conditions d’utilisation](${siteUrl(APP_ROUTES.terms)})`,
  `- [llms.txt](${siteUrl("/llms.txt")})`,
  `- [Plan du site](${siteUrl("/sitemap.xml")})`,
];

const sentence = (words: readonly string[]) => words.join(" ");

export const homeMarkdown = () =>
  `${[
    `# ${SITE.name} : ${LANDING_HERO.eyebrow.toLowerCase()}`,
    `> ${LANDING_HERO.lines.map(sentence).join(" ")}`,
    LANDING_HERO.description,
    `## ${LANDING_INTRO.title}`,
    LANDING_INTRO.description,
    ...LANDING_FIGURES.flatMap((figure) => [
      `### ${figure.title}`,
      figure.description,
    ]),
    ...LANDING_SECTIONS.flatMap((section) => [
      `## ${section.title.join(" ")}`,
      section.description,
      section.features
        .map((feature) => `- **${feature.title}** : ${feature.description}`)
        .join("\n"),
    ]),
    `## ${LANDING_INTEGRATIONS.title}`,
    LANDING_INTEGRATIONS.description,
    LANDING_INTEGRATIONS.items
      .map(
        (item) =>
          `- **${item.label}** (${item.available ? "disponible" : "bientôt"}) : ${item.detail}`,
      )
      .join("\n"),
    ...LANDING_INTEGRATION_BENEFITS.flatMap((benefit) => [
      `### ${benefit.title}`,
      benefit.description,
    ]),
    `## ${LANDING_ABOUT.title}`,
    LANDING_ABOUT.purpose,
    "## Nouveautés",
    LANDING_CHANGELOG.map(
      (entry) => `- **${entry.title}** (${entry.date}) : ${entry.description}`,
    ).join("\n"),
    "## Liens",
    KEY_LINKS.join("\n"),
  ].join("\n\n")}\n`;

export const notFoundMarkdown = (pathname: string) =>
  `${[
    "# Page introuvable",
    `Aucune page n’existe à l’adresse \`${pathname}\` sur ${SITE.name}. Elle a peut-être été déplacée ou supprimée.`,
    "## Pages utiles",
    [`- [Accueil](${siteUrl(APP_ROUTES.home)})`, ...KEY_LINKS].join("\n"),
  ].join("\n\n")}\n`;
