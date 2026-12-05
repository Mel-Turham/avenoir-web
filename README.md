# Avenoir – Front-end

[![CI](https://github.com/Mel-Turham/avenoir/actions/workflows/ci.yml/badge.svg)](https://github.com/Mel-Turham/avenoir/actions/workflows/ci.yml)
[![Licence MIT](https://img.shields.io/badge/licence-MIT-blue.svg)](LICENSE)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/hero-dark.webp">
  <img src=".github/assets/hero-light.webp" alt="Page d'accueil d'Avenoir : « Moins de bruit. Plus d'avance. » au-dessus du calendrier en vue semaine">
</picture>

Application web d'Avenoir, qui réunit **tâches, calendrier et équipe** dans un seul espace.

Elle couvre le tableau de bord, les tâches en kanban, le calendrier (synchronisé avec Google Agenda et Outlook), la messagerie d'équipe en temps réel (fichiers, images, notes vocales), les notifications, la gestion des espaces de travail et de leurs membres, et un client mail multi-comptes (Outlook, Gmail, IMAP/SMTP) dans l'espace personnel.

L'API se trouve dans le dépôt [server-avenoir](https://github.com/Mel-Turham/server-avenoir).

## Stack

Next.js 16 (App Router, React Compiler, Cache Components) · React 19 · TypeScript · Tailwind CSS 4 · Base UI · TanStack Query · Zustand · Socket.IO · Motion · Biome · Bun · Sentry · PostHog

## Démarrage

Prérequis : [Bun](https://bun.sh) 1.4 et l'API qui tourne en local.

```bash
bun install
cp .env.example .env.local    # puis remplir les variables
bun run dev
```

L'application tourne sur `http://localhost:3000`.

## Variables d'environnement

| Variable                                                                             | Rôle                                                           |
| ------------------------------------------------------------------------------------ | -------------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL`                                                                | URL de l'API, par exemple `http://localhost:8080/api/v1`       |
| `NEXT_PUBLIC_SOCKET_URL`                                                             | URL du serveur temps réel, par exemple `http://localhost:8080` |
| `NEXT_PUBLIC_SITE_URL`                                                               | URL publique du site (métadonnées, sitemap)                    |
| `NEXT_PUBLIC_SENTRY_DSN`, `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN`        | Suivi des erreurs et envoi des source maps                     |
| `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_POSTHOG_HOST`, `NEXT_PUBLIC_POSTHOG_UI_HOST` | Analytics produit                                              |

Sentry et PostHog sont facultatifs en local.

## Scripts

| Commande            | Rôle                         |
| ------------------- | ---------------------------- |
| `bun run dev`       | Serveur de développement     |
| `bun run build`     | Build de production          |
| `bun run start`     | Lance le build de production |
| `bun run lint`      | Lint et formatage avec Biome |
| `bun run format`    | Formate le code              |
| `bun run typecheck` | Vérification TypeScript      |
| `bun run test`      | Tests unitaires (`bun test`) |

## Structure

```
src/
  app/          routes (App Router) : landing, auth, dashboard
  components/   composants partagés, dont ui/ (design system)
  core/         client API, routes, requêtes, temps réel, configuration
  features/     un dossier par domaine : tasks, calendar, chat, mail…
  hooks/        hooks partagés
  lib/          utilitaires
  shared/       types partagés avec l'API
  store/        état global (Zustand)
```

## Conventions

- Commits au format [Conventional Commits](https://www.conventionalcommits.org/fr/) : `feat(mail): …`, `fix(chat): …`, `chore(deps): …`. Le format sert à calculer la version et le changelog.
- Une branche par changement, fusionnée dans `main` par pull request une fois la CI au vert.
- Les composants de `src/components/ui` remplacent les éléments natifs (`button`, `input`…).

## CI/CD

### Intégration continue

Le workflow [`ci.yml`](.github/workflows/ci.yml) tourne sur chaque pull request et chaque push sur `main` :

- **Lint, typecheck & tests** : `biome ci` sur les fichiers modifiés, `tsc --noEmit`, `bun test`
- **Build** : `next build`
- **Dependency audit** : `bun audit --audit-level=high`

Dependabot propose chaque semaine les mises à jour des dépendances et des actions GitHub.

### Déploiement

Le déploiement est assuré par **Vercel** via son intégration GitHub :

- chaque pull request reçoit une URL de preview ;
- chaque push sur `main` part en production, sur [avenoir.melturham.me](https://avenoir.melturham.me).

Les variables d'environnement de production sont définies dans le projet Vercel.

Vercel ne crée pas de deployments GitHub, seulement un statut de commit. Le workflow [`deployments.yml`](.github/workflows/deployments.yml) suit ce statut sur `main` et enregistre chaque mise en production dans l'environnement GitHub **Production**, visible dans la section Deployments du dépôt.

### Versions et tags

Le workflow [`release.yml`](.github/workflows/release.yml) utilise [release-please](https://github.com/googleapis/release-please) :

1. À chaque push sur `main`, il ouvre ou met à jour une pull request de release qui calcule la prochaine version à partir des commits (`fix` → patch, `feat` → mineure, `!` ou `BREAKING CHANGE` → majeure ; avant la 1.0, une rupture fait passer à la mineure suivante).
2. Fusionner cette pull request met à jour `package.json` et `CHANGELOG.md`, crée le tag `vX.Y.Z` et publie la release GitHub.

## Licence

[MIT](LICENSE) © Mel Turham
