import { APP_ROUTES } from "@/core/config/app-routes";
import { SITE, siteUrl } from "@/core/config/site";

const LLMS_TXT = `# ${SITE.name}

> ${SITE.descriptor}. ${SITE.description}

Avenoir est une application web de planification en français. Elle réunit un calendrier (vues jour, semaine et mois), la gestion de tâches (tableau ou liste, priorités, échéances), la disponibilité et la charge de l’équipe, des espaces de travail séparés (personnel et équipes) et une messagerie d’équipe en temps réel. La synchronisation avec Google Calendar est disponible ; Outlook et Apple Calendar arrivent bientôt. Avenoir est gratuit et n’utilise pas l’intelligence artificielle sur vos données.

## Pages

- [Accueil](${siteUrl(APP_ROUTES.home)}): présentation des fonctionnalités, intégrations et nouveautés
- [Créer un compte](${siteUrl(APP_ROUTES.auth.signup)}): inscription par email ou avec Google
- [Se connecter](${siteUrl(APP_ROUTES.auth.login)}): accès à l’application

## Informations légales

- [Politique de confidentialité](${siteUrl(APP_ROUTES.privacy)}): données collectées, usage des données Google, suppression
- [Privacy Policy](${siteUrl(APP_ROUTES.privacyEn)}): English version of the privacy policy
- [Conditions d’utilisation](${siteUrl(APP_ROUTES.terms)}): règles d’utilisation du service
`;

export function GET() {
  return new Response(LLMS_TXT, {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
